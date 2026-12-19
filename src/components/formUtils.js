// After a failed submit, bring the first error into view (below the fixed header) and focus it.
export function scrollToError(form) {
  requestAnimationFrame(() => {
    const bad = form?.querySelector('.fld.bad, .chipset.bad');
    if (!bad) return;
    const hdr = document.querySelector('.hdr')?.offsetHeight || 0;
    window.scrollTo({ top: bad.getBoundingClientRect().top + window.scrollY - hdr - 24, behavior: 'smooth' });
    bad.querySelector('input, select, textarea, button')?.focus({ preventScroll: true });
  });
}
