// The taskbar height lives in CSS (--taskbar-height: 30px, 40px on phones) so
// the stylesheet and the drag/layout maths can't drift apart.
export const getTaskbarHeight = () => {
  if (typeof window === 'undefined') return 30
  const value = getComputedStyle(document.documentElement).getPropertyValue('--taskbar-height')
  return parseInt(value, 10) || 30
}
