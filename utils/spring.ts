/**
 * Simple, high-performance spring physics calculator for Three.js animations.
 * Avoids heavy React-spring allocations by running raw math per-frame.
 *
 * These springs run inside useFrame for every animated letter on screen, so the
 * update() methods must not allocate. The module-level scratch objects below are
 * reused across every instance — safe because updates are strictly sequential on
 * the main thread.
 */

import * as THREE from 'three';

// Below these thresholds a spring is visually at rest and can stop being ticked.
const REST_DISPLACEMENT = 0.001;
const REST_VELOCITY = 0.001;

export class Spring {
  target: number;
  current: number;
  velocity: number;
  stiffness: number;
  damping: number;
  mass: number;

  constructor(current: number, target: number, stiffness = 150, damping = 15, mass = 1) {
    this.current = current;
    this.target = target;
    this.velocity = 0;
    this.stiffness = stiffness;
    this.damping = damping;
    this.mass = mass;
  }

  update(dt: number) {
    // Prevent huge dt jumps from exploding the physics
    const safeDt = Math.min(dt, 0.1);

    const force = -this.stiffness * (this.current - this.target);
    const dampingForce = -this.damping * this.velocity;
    const acceleration = (force + dampingForce) / this.mass;

    this.velocity += acceleration * safeDt;
    this.current += this.velocity * safeDt;

    return this.current;
  }

  get isAtRest() {
    return (
      Math.abs(this.current - this.target) < REST_DISPLACEMENT &&
      Math.abs(this.velocity) < REST_VELOCITY
    );
  }

  setTarget(target: number) {
    this.target = target;
  }
}

/**
 * 3D Vector version of the spring
 */
export class VectorSpring {
  target: THREE.Vector3;
  current: THREE.Vector3;
  velocity: THREE.Vector3;
  stiffness: number;
  damping: number;
  mass: number;

  constructor(current: THREE.Vector3, target: THREE.Vector3, stiffness = 150, damping = 15, mass = 1) {
    this.current = current.clone();
    this.target = target.clone();
    this.velocity = new THREE.Vector3();
    this.stiffness = stiffness;
    this.damping = damping;
    this.mass = mass;
  }

  update(dt: number) {
    const safeDt = Math.min(dt, 0.1);

    // F = -k(x - target) - c(v)
    const forceX = -this.stiffness * (this.current.x - this.target.x);
    const forceY = -this.stiffness * (this.current.y - this.target.y);
    const forceZ = -this.stiffness * (this.current.z - this.target.z);

    const dampX = -this.damping * this.velocity.x;
    const dampY = -this.damping * this.velocity.y;
    const dampZ = -this.damping * this.velocity.z;

    this.velocity.x += ((forceX + dampX) / this.mass) * safeDt;
    this.velocity.y += ((forceY + dampY) / this.mass) * safeDt;
    this.velocity.z += ((forceZ + dampZ) / this.mass) * safeDt;

    this.current.addScaledVector(this.velocity, safeDt);

    return this.current;
  }

  get isAtRest() {
    return (
      this.current.distanceToSquared(this.target) < REST_DISPLACEMENT * REST_DISPLACEMENT &&
      this.velocity.lengthSq() < REST_VELOCITY * REST_VELOCITY
    );
  }

  setTarget(target: THREE.Vector3) {
    this.target.copy(target);
  }
}

// Scratch objects for QuaternionSpring.update — see note at top of file.
const _delta = new THREE.Quaternion();
const _inverse = new THREE.Quaternion();
const _axis = new THREE.Vector3();
const _stepAxis = new THREE.Vector3();
const _step = new THREE.Quaternion();

/**
 * Quaternion version for smooth rotations
 */
export class QuaternionSpring {
  target: THREE.Quaternion;
  current: THREE.Quaternion;
  velocity: THREE.Vector3; // angular velocity
  stiffness: number;
  damping: number;
  mass: number;

  constructor(current: THREE.Quaternion, target: THREE.Quaternion, stiffness = 150, damping = 15, mass = 1) {
    this.current = current.clone();
    this.target = target.clone();
    this.velocity = new THREE.Vector3();
    this.stiffness = stiffness;
    this.damping = damping;
    this.mass = mass;
  }

  update(dt: number) {
    const safeDt = Math.min(dt, 0.1);

    // Axis-angle difference between current and target gives the rotational error
    _inverse.copy(this.current).invert();
    _delta.copy(this.target).multiply(_inverse);

    _axis.set(_delta.x, _delta.y, _delta.z);
    let angle = 2 * Math.acos(Math.max(-1, Math.min(1, _delta.w)));

    // keep angle between -PI and PI
    if (angle > Math.PI) {
        angle -= 2 * Math.PI;
    }

    // if angle is very small, avoid axis normalization issues
    if (Math.abs(angle) > 0.0001) {
        _axis.normalize();

        const forceX = this.stiffness * (_axis.x * angle) - this.damping * this.velocity.x;
        const forceY = this.stiffness * (_axis.y * angle) - this.damping * this.velocity.y;
        const forceZ = this.stiffness * (_axis.z * angle) - this.damping * this.velocity.z;

        this.velocity.x += (forceX / this.mass) * safeDt;
        this.velocity.y += (forceY / this.mass) * safeDt;
        this.velocity.z += (forceZ / this.mass) * safeDt;
    } else {
        // Just damp the velocity if we're basically there
        this.velocity.x -= this.damping * this.velocity.x * safeDt;
        this.velocity.y -= this.damping * this.velocity.y * safeDt;
        this.velocity.z -= this.damping * this.velocity.z * safeDt;
    }

    const length = this.velocity.length();
    if (length > 0.0001) {
        _stepAxis.copy(this.velocity).divideScalar(length);
        _step.setFromAxisAngle(_stepAxis, length * safeDt);
        this.current.premultiply(_step);
        this.current.normalize(); // ensure it remains a valid rotation
    }

    return this.current;
  }

  get isAtRest() {
    return (
      Math.abs(this.current.dot(this.target)) > 1 - REST_DISPLACEMENT &&
      this.velocity.lengthSq() < REST_VELOCITY * REST_VELOCITY
    );
  }

  setTarget(target: THREE.Quaternion) {
    this.target.copy(target);
  }
}
