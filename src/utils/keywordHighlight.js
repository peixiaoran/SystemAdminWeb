/**
 * 关键字高亮：综合查询关键字搜索命中后，在表单查看页(_v)标黄提示来源字段
 */
export function resolveRouteKeyword (route) {
  return String(route?.query?.keyword ?? route?.query?.Keyword ?? '').trim()
}

const escapeHtml = (str) => String(str ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * 纯文本展示场景：只标黄命中的关键字子串，而非整段文本
 */
export function highlightKeywordHtml (value, keyword) {
  const escapedText = escapeHtml(value ?? '-')
  const kw = String(keyword ?? '').trim()
  if (!kw) return escapedText
  const pattern = new RegExp(escapeRegExp(escapeHtml(kw)), 'gi')
  return escapedText.replace(pattern, (match) => `<mark class="kw-hit-text">${match}</mark>`)
}

/**
 * 富文本 HTML 展示场景（如内容摘要）：解析出的文本节点逐个标黄命中的关键字子串，
 * 仅保留安全标签后高亮文本节点
 */
export function highlightHtmlContent (html, keyword) {
  const input = String(html ?? '')
  if (!input || typeof window === 'undefined' || typeof DOMParser === 'undefined') return ''
  const allowed = new Set(['P', 'BR', 'STRONG', 'B', 'EM', 'I', 'S', 'U', 'MARK', 'SPAN', 'DIV', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'TABLE', 'TBODY', 'THEAD', 'TFOOT', 'TR', 'TH', 'TD', 'COLGROUP', 'COL', 'HR'])
  const parsed = new window.DOMParser().parseFromString(input, 'text/html')
  const clean = document.createElement('div')
  function copySafe (sourceNode, parent) {
    if (sourceNode.nodeType === window.Node.TEXT_NODE) {
      parent.appendChild(document.createTextNode(sourceNode.nodeValue))
    } else if (sourceNode.nodeType === window.Node.ELEMENT_NODE && allowed.has(sourceNode.tagName)) {
      const element = document.createElement(sourceNode.tagName.toLowerCase())
      parent.appendChild(element)
      sourceNode.childNodes.forEach(child => copySafe(child, element))
    }
  }
  parsed.body.childNodes.forEach(node => copySafe(node, clean))
  const source = clean.innerHTML
  const kw = String(keyword ?? '').trim()
  if (!kw || !source) return source

  try {
    const parser = new window.DOMParser()
    const doc = parser.parseFromString(`<div>${source}</div>`, 'text/html')
    const root = doc.body.firstElementChild
    if (!root) return source

    const pattern = new RegExp(escapeRegExp(kw), 'gi')
    const walker = doc.createTreeWalker(root, window.NodeFilter.SHOW_TEXT)
    const textNodes = []
    let node
    while ((node = walker.nextNode())) {
      pattern.lastIndex = 0
      if (pattern.test(node.nodeValue)) textNodes.push(node)
    }

    textNodes.forEach((textNode) => {
      const text = textNode.nodeValue
      const frag = doc.createDocumentFragment()
      let lastIndex = 0
      pattern.lastIndex = 0
      let match
      while ((match = pattern.exec(text))) {
        if (match.index > lastIndex) {
          frag.appendChild(doc.createTextNode(text.slice(lastIndex, match.index)))
        }
        const mark = doc.createElement('mark')
        mark.className = 'kw-hit-text'
        mark.textContent = match[0]
        frag.appendChild(mark)
        lastIndex = match.index + match[0].length
        if (match[0].length === 0) pattern.lastIndex += 1
      }
      if (lastIndex < text.length) {
        frag.appendChild(doc.createTextNode(text.slice(lastIndex)))
      }
      textNode.parentNode.replaceChild(frag, textNode)
    })

    return root.innerHTML
  } catch {
    return source
  }
}
