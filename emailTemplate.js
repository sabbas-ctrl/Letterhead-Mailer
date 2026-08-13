/**
 * EMAIL TEMPLATE — Entry point.
 * Routes to block-based renderer.
 */
const { renderEmailHTML } = require('./templates');

function buildEmailHTML({ body, letterhead, activeBlocks }) {
  return renderEmailHTML({ activeBlocks, letterhead, body });
}

module.exports = { buildEmailHTML };
