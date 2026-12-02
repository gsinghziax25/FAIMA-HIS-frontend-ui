"use client";

import {
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
} from "lucide-react";
import {
  InfoTooltip,
  needsExtraConfig,
  Question,
  QUESTION_TYPE_GROUPS,
} from "../../constants";

interface QuestionsEditorProps {
  questions: Question[];
  onChange: any;
}

export default function QuestionsEditor({
  questions,
  onChange,
}: QuestionsEditorProps) {
  const update = (id: string, patch: Partial<Question>) =>
    onChange(questions.map((q) => (q.id === id ? { ...q, ...patch } : q)));

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= questions.length) return;
    const next = [...questions];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const addQuestion = () =>
    onChange([
      ...questions,
      {
        id: String(Date.now()),
        checked: true,
        label: "New Question",
        type: "CUSTOM",
        required: true,
      },
    ]);

  const removeQuestion = (id: string) =>
    onChange(questions.filter((q) => q.id !== id));

  return (
    <div className="pt-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-1">
        <span className="text-red-500">*</span> Questions{" "}
        <InfoTooltip text="Select the information you want to collect from leads through the form." />
      </h3>
      <p className="text-xs text-gray-500 mb-4">
        Select the customer information you want to collect.
      </p>

      <div className="space-y-3">
        {questions.map((q, idx) => (
          <div
            key={q.id}
            className="p-3 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors bg-gray-50/50"
          >
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
              <div
                className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center cursor-pointer ${
                  q.checked
                    ? "bg-[#1a2b4b] text-white"
                    : "border border-gray-300 bg-white"
                }`}
                onClick={() => update(q.id, { checked: !q.checked })}
              >
                {q.checked && <CheckCircle2 className="w-5 h-5" />}
              </div>

              <input
                type="text"
                value={q.label}
                onChange={(e) => update(q.id, { label: e.target.value })}
                placeholder="Question label"
                className="flex-1 min-w-[120px] border border-gray-300 rounded text-sm p-2 outline-none focus:border-[#1a2b4b]"
              />

              <select
                value={q.type}
                onChange={(e) => update(q.id, { type: e.target.value as any })}
                className="w-44 shrink-0 border border-gray-300 rounded text-sm p-2 outline-none focus:border-[#1a2b4b] bg-white"
              >
                {QUESTION_TYPE_GROUPS?.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              <div
                className="flex items-center gap-1.5 cursor-pointer w-24 shrink-0"
                onClick={() => update(q.id, { required: !q.required })}
              >
                {q.required ? (
                  <CheckCircle2 className="w-4 h-4 text-gray-800" />
                ) : (
                  <Circle className="w-4 h-4 text-gray-400" />
                )}
                <span
                  className={`text-sm ${
                    q.required ? "text-gray-900 font-medium" : "text-gray-500"
                  }`}
                >
                  Required
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0 ml-auto">
                <div className="flex flex-col">
                  <button
                    type="button"
                    onClick={() => move(idx, -1)}
                    disabled={idx === 0}
                    className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded disabled:opacity-40"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => move(idx, 1)}
                    disabled={idx === questions.length - 1}
                    className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded disabled:opacity-40"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => removeQuestion(q.id)}
                  className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {needsExtraConfig(q.type) && (
              <div className="mt-3 pl-8 grid grid-cols-1 sm:grid-cols-3 gap-2">
                {q.type === "CUSTOM" && (
                  <>
                    <input
                      type="text"
                      value={q.customKey || ""}
                      onChange={(e) =>
                        update(q.id, { customKey: e.target.value })
                      }
                      placeholder="Key (optional, auto from label)"
                      className="border border-gray-300 rounded text-xs p-2 outline-none focus:border-[#1a2b4b]"
                    />
                    <input
                      type="text"
                      value={q.options || ""}
                      onChange={(e) =>
                        update(q.id, { options: e.target.value })
                      }
                      placeholder="Answer options, comma separated"
                      className="sm:col-span-2 border border-gray-300 rounded text-xs p-2 outline-none focus:border-[#1a2b4b]"
                    />
                  </>
                )}

                {q.type === "SLIDER" && (
                  <>
                    <input
                      type="number"
                      value={q.min ?? ""}
                      onChange={(e) =>
                        update(q.id, { min: Number(e.target.value) })
                      }
                      placeholder="Min"
                      className="border border-gray-300 rounded text-xs p-2 outline-none focus:border-[#1a2b4b]"
                    />
                    <input
                      type="number"
                      value={q.max ?? ""}
                      onChange={(e) =>
                        update(q.id, { max: Number(e.target.value) })
                      }
                      placeholder="Max"
                      className="border border-gray-300 rounded text-xs p-2 outline-none focus:border-[#1a2b4b]"
                    />
                    <input
                      type="number"
                      value={q.step ?? ""}
                      onChange={(e) =>
                        update(q.id, { step: Number(e.target.value) })
                      }
                      placeholder="Step"
                      className="border border-gray-300 rounded text-xs p-2 outline-none focus:border-[#1a2b4b]"
                    />
                  </>
                )}

                {(q.type === "LOCAL_DEALER" ||
                  q.type === "STORE_LOOKUP" ||
                  q.type === "STORE_LOOKUP_WITH_TYPEAHEAD") && (
                  <input
                    type="text"
                    value={q.dataSource || ""}
                    onChange={(e) =>
                      update(q.id, { dataSource: e.target.value })
                    }
                    placeholder={
                      q.type === "LOCAL_DEALER"
                        ? "Dealer list / data source reference"
                        : "Store list / data source reference"
                    }
                    className="sm:col-span-3 border border-gray-300 rounded text-xs p-2 outline-none focus:border-[#1a2b4b]"
                  />
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addQuestion}
        className="mt-4 flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
      >
        <Plus className="w-4 h-4" />
        Add question
      </button>
    </div>
  );
}
