export const fields = {
  math: ['ریاضیات', 'Mathematics'],
  physics: ['فیزیک', 'Physics'],
  computing: ['علوم کامپیوتر', 'Computer science'],
  statistics: ['آمار و احتمال', 'Statistics'],
  electrical: ['مهندسی برق', 'Electrical engineering'],
  finance: ['حسابداری و مالی','Accounting and finance'],
  economics: ['اقتصاد','Economics'],
  business: ['کسب‌وکار','Business'],
  humanities: ['علوم انسانی','Humanities'],
  social: ['علوم اجتماعی','Social sciences'],
  chemistry: ['شیمی','Chemistry'],
  biology: ['علوم زیستی','Life sciences'],
  health: ['علوم سلامت','Health sciences'],
  education: ['آموزش','Education'],
  engineering: ['مهندسی','Engineering'],
};
export const art = {
  math: 'calculus',
  physics: 'physics',
  computing: 'computing',
  statistics: 'statistics',
  electrical: 'circuit',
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
