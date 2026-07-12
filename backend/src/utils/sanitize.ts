import DOMPurify from 'isomorphic-dompurify';

/**
 * Sanitize rich-text HTML produced by the admin Tiptap editor before it is
 * stored and later rendered with `dangerouslySetInnerHTML` on the public site.
 * This closes the stored-XSS hole where a compromised/injected admin payload
 * could ship <script>, event handlers, or javascript: URLs to visitors.
 */
const ALLOWED_TAGS = [
  'p', 'br', 'hr', 'blockquote', 'pre', 'code',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'ul', 'ol', 'li',
  'strong', 'b', 'em', 'i', 'u', 's', 'strike', 'mark', 'sub', 'sup',
  'a', 'img', 'figure', 'figcaption',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'span', 'div',
];

const ALLOWED_ATTR = [
  'href', 'target', 'rel', 'title',
  'src', 'alt', 'width', 'height',
  'class', 'colspan', 'rowspan',
];

export const sanitizeHtml = (dirty: unknown): string => {
  if (typeof dirty !== 'string' || dirty.length === 0) {
    return '';
  }

  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS,
    ALLOWED_ATTR,
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i,
    ADD_ATTR: ['target'],
    FORBID_TAGS: ['script', 'style', 'iframe', 'object', 'embed', 'form'],
    FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'style'],
  });
};
