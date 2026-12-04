export const fields = {
  math: ['ریاضیات', 'Mathematics'],
  physics: ['فیزیک', 'Physics'],
  computing: ['علوم کامپیوتر', 'Computer science'],
  statistics: ['آمار و احتمال', 'Statistics'],
};
export const art = {
  math: 'calculus',
  physics: 'physics',
  computing: 'computing',
  statistics: 'statistics',
};
export const roles = ['student', 'contributor', 'reviewer', 'admin'];
export const isReviewer = (role) => role === 'reviewer' || role === 'admin';
export const canWriteArticle = (role) => ['contributor', 'reviewer', 'admin'].includes(role);
export const normalize = (value) =>
  String(value ?? '')
    .normalize('NFKC')
    .toLowerCase()
    .replace(/ي|ى/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[\u064b-\u065f]/g, '')
    .replace(/[\u200c\s]+/g, ' ')
    .trim();
