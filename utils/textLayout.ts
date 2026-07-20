import type { Font } from 'three-stdlib';

export interface CharLayout {
  char: string;
  x: number;
  y: number;
  width: number;
}

export interface TextLayout {
  chars: CharLayout[];
  maxWidth: number;
  totalHeight: number;
}

/**
 * Calculates the exact 3D positions for each character in a string,
 * given a specific font and size. This allows us to render individual
 * Text3D components while maintaining correct proportional spacing.
 */
export function calculateTextLayout(
  text: string,
  font: Font | null,
  size: number,
  letterSpacing: number = 0,
  lineHeight: number = 1
): TextLayout {
  if (!font) {
    return { chars: [], maxWidth: 0, totalHeight: 0 };
  }

  const chars: CharLayout[] = [];
  let maxWidth = 0;
  
  // Font resolution is typically 1000 or similar
  const scale = size / font.data.resolution;
  const lines = text.split('\n');
  
  // lineHeight is usually relative to the font size
  const actualLineHeight = size * lineHeight;

  let y = 0;

  for (let j = 0; j < lines.length; j++) {
    const line = lines[j];
    let x = 0;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === ' ') {
        // Approximate space width
        x += size * 0.3 + letterSpacing;
        continue;
      }

      const glyph = font.data.glyphs[char] || font.data.glyphs['?'];
      if (!glyph) {
        continue;
      }

      // Horizontal advance
      const width = glyph.ha * scale;

      chars.push({
        char,
        x,
        y,
        width
      });

      x += width + letterSpacing;
    }
    
    if (x > maxWidth) {
      maxWidth = x;
    }
    
    y -= actualLineHeight;
  }

  // Center alignment: Shift all characters so the entire block is centered at 0,0
  const totalHeight = Math.abs(y);
  const xOffset = maxWidth / 2;
  const yOffset = totalHeight / 2 - (size / 2); // approximate vertical center

  const centeredChars = chars.map(c => ({
    ...c,
    x: c.x - xOffset,
    y: c.y + yOffset
  }));

  return {
    chars: centeredChars,
    maxWidth,
    totalHeight
  };
}
