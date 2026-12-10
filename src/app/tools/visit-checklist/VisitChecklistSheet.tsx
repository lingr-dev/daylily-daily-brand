"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { buttonClass } from "@/components/Button";
import { Container } from "@/components/Container";
import { checklistSections, totalChecklistItems } from "./checklist-data";
import styles from "./visit-checklist.module.css";

const adjustmentBlankRows = [0, 1] as const;
const questionBlankLines = [1, 2, 3] as const;
const followUpBlankLines = [0, 1] as const;

export function VisitChecklistSheet() {
  const [checkedIds, setCheckedIds] = useState<ReadonlySet<string>>(() => new Set());

  const checkedCount = checkedIds.size;

  function toggleItem(id: string) {
    setCheckedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function handleReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCheckedIds(new Set());
  }

  function handlePrint() {
    window.print();
  }

  return (
    <section
      id="visit-checklist"
      aria-labelledby="visit-checklist-title"
      className={`${styles.sheet} scroll-mt-24 border-b border-hair bg-surface-container`}
    >
      <Container className="py-10 md:py-14 print:p-0">
        <form onReset={handleReset} className="mx-auto max-w-3xl print:max-w-none">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between print:block">
            <div>
              <h2 id="visit-checklist-title" className="text-title-2 font-semibold print:text-title-3">
                <span className="inline-block">复诊准备清单</span>
                <span className="inline-block print:hidden">（可勾选、可打印）</span>
              </h2>
              <p className="mt-2 text-body-sm leading-relaxed text-content-secondary print:hidden">
                逐项核对已有资料，不需要登录或填写健康正文。下方留有纸面手写位置，方便打印带去诊室。
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 print:hidden">
              <span
                aria-live="polite"
                className="rounded-pill bg-sand-wash px-3 py-1.5 text-body-sm font-medium text-brand-deep"
              >
                已勾选 {checkedCount} / {totalChecklistItems} 项
              </span>
              <button
                type="button"
                onClick={handlePrint}
                className={buttonClass("primary", "cursor-pointer")}
              >
                打印清单
              </button>
              <button
                type="reset"
                className={buttonClass("secondary", "cursor-pointer")}
              >
                重置勾选
              </button>
            </div>
          </div>

          <p className="mt-3 text-body-sm text-content-secondary print:hidden">
            勾选状态会同步保留在打印页中；也可以打开浏览器菜单选择「打印」，或按 Ctrl+P / ⌘P 预览一页 A4 清单。
          </p>

          <div className="mt-6 print:mt-2">
            <div className={styles.paperFields}>
              <div className={styles.paperField}>
                <span className={styles.paperFieldLabel}>就诊人</span>
                <span className={styles.paperLine} aria-hidden="true" />
              </div>
              <div className={styles.paperField}>
                <span className={styles.paperFieldLabel}>复诊日期</span>
                <span className={styles.paperLine} aria-hidden="true" />
              </div>
              <div className={styles.paperField}>
                <span className={styles.paperFieldLabel}>医院或科室</span>
                <span className={styles.paperLine} aria-hidden="true" />
              </div>
            </div>

            <div className={styles.sectionList}>
              {checklistSections.map((section) => {
                const sectionChecked = section.items.filter((item) =>
                  checkedIds.has(item.id),
                ).length;

                return (
                  <div
                    key={section.id}
                    role="group"
                    aria-labelledby={`section-${section.id}`}
                    className={styles.groupCard}
                  >
                    <div className={styles.groupHeader}>
                      <h3 id={`section-${section.id}`} className={styles.groupTitle}>
                        <span className={styles.groupStep}>{section.step}</span>
                        <span>{section.title}</span>
                      </h3>
                      <span className="text-caption font-medium text-content-secondary print:hidden">
                        {sectionChecked} / {section.items.length}
                      </span>
                    </div>

                    <p className="mt-1.5 text-body-sm leading-relaxed text-content-secondary print:hidden">
                      {section.summary}
                    </p>

                    <ul className={styles.itemList}>
                      {section.items.map((item) => {
                        const isChecked = checkedIds.has(item.id);

                        return (
                          <li key={item.id}>
                            <label htmlFor={item.id} className={styles.itemLabel}>
                              <input
                                id={item.id}
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleItem(item.id)}
                                className={styles.nativeCheckbox}
                              />
                              <span className={styles.checkBox} aria-hidden="true">
                                <svg
                                  viewBox="0 0 16 16"
                                  fill="none"
                                  className={styles.checkMark}
                                >
                                  <path
                                    d="M3.2 8.4L6.5 11.7L12.8 4.4"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </span>
                              <span className={styles.itemText}>{item.label}</span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>

                    {section.id === "adjustment-dates" && (
                      <div className={styles.writeBlock}>
                        <p className={styles.writeBlockTitle}>
                          已知调整日期简记
                          <span className="print:hidden">（打印后纸面手写，不在网页填写）</span>
                        </p>
                        <div className={styles.adjustRows} aria-hidden="true">
                          {adjustmentBlankRows.map((row) => (
                            <div key={row} className={styles.adjustRow}>
                              <div className={styles.paperField}>
                                <span>调整日期</span>
                                <span className={styles.paperLine} />
                              </div>
                              <div className={styles.paperField}>
                                <span>变动简记</span>
                                <span className={styles.paperLine} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {section.id === "doctor-questions" && (
                      <>
                        <div className={styles.writeBlock}>
                          <p className={styles.writeBlockTitle}>
                            想问医生的问题<span className="print:hidden">（打印后纸面手写）</span>
                          </p>
                          <div className={styles.writeLines} aria-hidden="true">
                            {questionBlankLines.map((num) => (
                              <div key={num} className={styles.writeLineRow}>
                                <span className={styles.writeLineNum}>{num}.</span>
                                <span className={styles.writeRule} />
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className={styles.writeBlock}>
                          <p className={styles.writeBlockTitle}>
                            复诊新安排与下次复诊时间<span className="print:hidden">（诊室纸面手写）</span>
                          </p>
                          <div className={styles.writeLines} aria-hidden="true">
                            {followUpBlankLines.map((row) => (
                              <div key={row} className={styles.writeLineRow}>
                                <span className={styles.writeRule} />
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    {section.guideLink && (
                      <p className="mt-3 text-body-sm print:hidden">
                        <Link
                          href={section.guideLink.href}
                          className="font-medium text-brand-deep underline underline-offset-4"
                        >
                          {section.guideLink.label}
                        </Link>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-5 text-body-sm text-content-secondary print:hidden">
            勾选状态仅留在当前浏览器页面，刷新或点击「重置勾选」即可清空；页面不收集、不上传任何健康正文。
          </p>
          <p className="mt-2 text-body-sm text-content-secondary print:hidden">
            清单更新于 <time dateTime="2026-12-10">2026 年 12 月 10 日</time>
          </p>

          <p className="mt-4 hidden text-caption print:block">
            萱草日签 · www.lingerer.cn/tools/visit-checklist/ · 仅作复诊前资料整理，涉及诊疗与用药调整请遵循医生或药师指导。
          </p>
        </form>
      </Container>
    </section>
  );
}
