// 주소 복사 버튼
document.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-copy]");
  if (!btn) return;
  const label = btn.querySelector("span");
  const original = label.textContent;
  try {
    await navigator.clipboard.writeText(btn.dataset.copy);
    label.textContent = "복사됐어요!";
  } catch {
    label.textContent = "복사 실패";
  }
  setTimeout(() => (label.textContent = original), 1800);
});

// 메뉴 탭 상태(aria) + 키보드 이동. 콘텐츠 로드는 HTMX가 담당.
document.addEventListener("DOMContentLoaded", () => {
  const tablist = document.querySelector("[data-tabs]");
  const panel = document.getElementById("menu-panel");
  if (!tablist || !panel) return;

  const tabs = [...tablist.querySelectorAll('[role="tab"]')];

  const select = (tab) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    panel.setAttribute("aria-labelledby", tab.id);
    tab.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  tabs.forEach((tab) => tab.addEventListener("click", () => select(tab)));

  // ←/→/Home/End 로 탭 이동 후 해당 탭 로드
  tablist.addEventListener("keydown", (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const tab = tabs[(next + tabs.length) % tabs.length];
    tab.focus();
    tab.click();
  });
});
