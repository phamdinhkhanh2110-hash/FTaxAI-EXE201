/**
 * Model: chuyển dữ liệu từ backend sang đúng hình dạng mà các View đang dùng.
 * Backend:  { id, role, content, created_at, citations: [{ doc_number, article_number, article_title, excerpt, source_url }] }
 * View:     { id, sender, timestamp, content, sources: [{ id, label }], citations: [{ id, law, article, excerpt, link }] }
 */

const formatTime = (iso) =>
  iso ? new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';

const docName = (docNumber) => {
  if (docNumber.includes('/QH')) return `Luật số ${docNumber}`;
  if (docNumber.includes('NĐ-CP')) return `Nghị định ${docNumber}`;
  if (docNumber.includes('VBHN')) return `Văn bản hợp nhất ${docNumber}`;
  if (docNumber.includes('TT-')) return `Thông tư ${docNumber}`;
  return docNumber;
};

export function mapCitation(c) {
  return {
    id: `${c.doc_number}|${c.article_number}`,
    law: docName(c.doc_number),
    article: c.article_title ? `${c.article_number}: ${c.article_title}` : c.article_number,
    excerpt: c.excerpt || '',
    link: c.source_url || null,
  };
}

export function mapMessage(m) {
  const citations = (m.citations || []).map(mapCitation);
  return {
    id: m.id,
    sender: m.role === 'user' ? 'user' : 'assistant',
    timestamp: formatTime(m.created_at),
    content: m.content,
    isMarkdown: m.role !== 'user', // câu trả lời của bot là markdown
    sources: citations.map((c) => ({ id: c.id, label: `${c.article.split(':')[0]} · ${c.law}` })),
    citations,
  };
}

/** Chia danh sách hội thoại thành nhóm theo thời gian, giống giao diện sidebar. */
export function groupConversations(list) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const DAY = 24 * 60 * 60 * 1000;
  const groups = [
    { groupTitle: 'Hôm nay', items: [] },
    { groupTitle: '7 ngày trước', items: [] },
    { groupTitle: '30 ngày trước', items: [] },
    { groupTitle: 'Cũ hơn', items: [] },
  ];
  for (const c of list) {
    const t = new Date(c.updated_at).getTime();
    const item = { id: c.id, title: c.title };
    if (t >= startOfToday) groups[0].items.push(item);
    else if (t >= startOfToday - 7 * DAY) groups[1].items.push(item);
    else if (t >= startOfToday - 30 * DAY) groups[2].items.push(item);
    else groups[3].items.push(item);
  }
  return groups.filter((g) => g.items.length > 0);
}
