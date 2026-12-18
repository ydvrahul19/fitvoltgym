// Cleans post HTML so only safe formatting reaches the page.
import sanitizeHtml from 'sanitize-html';

const OPTIONS = {
  allowedTags: ['p', 'br', 'b', 'strong', 'i', 'em', 'u', 's', 'strike', 'h2', 'h3', 'h4', 'blockquote', 'ul', 'ol', 'li', 'a', 'img', 'pre', 'code', 'figure', 'figcaption', 'hr', 'div', 'span'],
  allowedAttributes: { a: ['href', 'target', 'rel'], img: ['src', 'alt'], '*': ['style'] },
  allowedStyles: { '*': { 'text-align': [/^(left|center|right|justify)$/] } },
  allowedSchemes: ['https', 'http', 'mailto'],
  allowedSchemesByTag: { img: ['https', 'data'] },
  transformTags: {
    h1: 'h2', h5: 'h4', h6: 'h4',
    a: sanitizeHtml.simpleTransform('a', { target: '_blank', rel: 'noopener noreferrer' }),
  },
  exclusiveFilter: f => f.tag === 'img' && !/^(https:\/\/|data:image\/(png|jpe?g|gif|webp|svg\+xml))/i.test(f.attribs.src || ''),
};

export const cleanHtml = html => sanitizeHtml(html || '', OPTIONS);
export const plainText = html => sanitizeHtml(html || '', { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, ' ').trim();
export const readMinutes = html => Math.max(1, Math.round(plainText(html).split(' ').filter(Boolean).length / 200));
