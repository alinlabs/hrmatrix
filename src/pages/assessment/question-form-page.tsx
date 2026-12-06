import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Textarea, FormHeaderActions, FormSaveBar } from '../../components/ui';
import { FormSectionCard } from '../../components/ui/form-section-card';
import {
  Plus,
  Trash2,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import {
  PageHeaderTitle,
  HideBottomNav,
} from '../../context/mobile-nav-context';
import { TestQuestion, TestCategory, QuestionType, QuestionOption } from './types';
import {
  getStoredQuestionBank,
  saveQuestionToBank,
  deleteQuestionFromBank,
} from './assessment-storage';
import { scrollToTop } from '../../components/layout/scroll-to-top';

const INDONESIAN_STOP_WORDS = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'untuk', 'dengan', 'atau', 'pada', 'adalah',
  'ini', 'itu', 'akan', 'dapat', 'bisa', 'agar', 'sebab', 'karena', 'jika', 'maka',
  'serta', 'saja', 'juga', 'oleh', 'secara', 'seperti', 'telah', 'sudah', 'dalam',
  'yaitu', 'ia', 'mereka', 'kami', 'kita', 'saya', 'anda', 'tersebut', 'ada',
  'tidak', 'bukan', 'hanya', 'harus', 'bahwa', 'pula', 'pun', 'antara', 'mengenai',
  'tentang', 'terhadap', 'hingga', 'sampai', 'yakni', 'sehingga', 'namun', 'tetapi',
  'melainkan', 'sambil', 'seraya', 'sewaktu', 'ketika', 'setelah', 'sebelum',
]);

export function extractIndonesianKeywords(text: string): string[] {
  if (!text.trim()) return [];
  const cleaned = text
    .toLowerCase()
    .replace(/[^\w\s-]/g, ' ')
    .replace(/\s+/g, ' ');

  const words = cleaned.split(' ');
  const rawKeywords: string[] = [];

  words.forEach((word) => {
    const trimmed = word.trim();
    if (trimmed.length <= 2) return;
    if (INDONESIAN_STOP_WORDS.has(trimmed)) return;

    let root = trimmed;
    root = root.replace(/(nya|kan|an|lah|kah)$/g, '');
    root = root.replace(/^(ber|me|di|ter|pe|se)/g, '');

    const finalWord = root.length >= 3 ? root : trimmed;
    if (finalWord.length >= 3 && !INDONESIAN_STOP_WORDS.has(finalWord)) {
      rawKeywords.push(finalWord);
    }
  });

  return Array.from(new Set(rawKeywords));
}

export const QuestionFormPage: React.FC = () => {
  const navigate = useNavigate();
  const { questionId } = useParams<{ questionId?: string }>();
  const isEditMode = Boolean(questionId);

  const [existingQuestion, setExistingQuestion] = useState<TestQuestion | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [category, setCategory] = useState<TestCategory>('cognitive');
  const [questionType, setQuestionType] = useState<QuestionType>('multiple_choice');
  const [questionText, setQuestionText] = useState('');
  const [tagsInput, setTagsInput] = useState('');

  const [options, setOptions] = useState<QuestionOption[]>([
    { id: 'opt-a', label: 'A', text: '', score: 10 },
    { id: 'opt-b', label: 'B', text: '', score: 0 },
    { id: 'opt-c', label: 'C', text: '', score: 0 },
    { id: 'opt-d', label: 'D', text: '', score: 0 },
  ]);
  const [correctOptId, setCorrectOptId] = useState('opt-a');

  const [multiOptions, setMultiOptions] = useState<QuestionOption[]>([
    { id: 'multi-1', label: '1', text: '', score: 10 },
    { id: 'multi-2', label: '2', text: '', score: 10 },
    { id: 'multi-3', label: '3', text: '', score: 0 },
    { id: 'multi-4', label: '4', text: '', score: 0 },
  ]);
  const [correctMultiOptIds, setCorrectMultiOptIds] = useState<string[]>(['multi-1', 'multi-2']);

  const [discOptions, setDiscOptions] = useState<QuestionOption[]>([
    { id: 'disc-d', label: 'A', text: '', discType: 'D', trait: 'Dominance' },
    { id: 'disc-i', label: 'B', text: '', discType: 'I', trait: 'Influence' },
    { id: 'disc-s', label: 'C', text: '', discType: 'S', trait: 'Steadiness' },
    { id: 'disc-c', label: 'D', text: '', discType: 'C', trait: 'Compliance' },
  ]);

  const [essayAnswerText, setEssayAnswerText] = useState('');
  const [isKeywordEnabled, setIsKeywordEnabled] = useState(true);
  const [formError, setFormError] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const detectedKeywords = useMemo(() => extractIndonesianKeywords(essayAnswerText), [essayAnswerText]);

  useEffect(() => {
    scrollToTop();
    if (!questionId) return;
    const bank = getStoredQuestionBank();
    const found = bank.find((q) => q.id === questionId);
    if (!found) {
      setNotFound(true);
      return;
    }
    setExistingQuestion(found);
    setCategory(found.category || 'cognitive');
    setQuestionType(found.questionType || 'multiple_choice');
    setQuestionText(found.questionText || '');
    setTagsInput(found.tags ? found.tags.join(', ') : '');

    if (found.questionType === 'disc_quadrant') {
      if (found.options && found.options.length > 0) setDiscOptions(found.options);
    } else if (found.questionType === 'multiple_answers') {
      if (found.options && found.options.length > 0) setMultiOptions(found.options);
      if (found.correctOptionIds && found.correctOptionIds.length > 0) {
        setCorrectMultiOptIds(found.correctOptionIds);
      } else if (found.options) {
        setCorrectMultiOptIds(found.options.filter((o) => o.score !== undefined && o.score > 0).map((o) => o.id));
      }
    } else if (found.questionType === 'essay') {
      setEssayAnswerText(found.essaySampleAnswer || '');
      setIsKeywordEnabled(found.isKeywordEnabled !== false);
    } else {
      if (found.options && found.options.length > 0) setOptions(found.options);
      if (found.correctOptionId) {
        setCorrectOptId(found.correctOptionId);
      } else if (found.options) {
        const correctOpt = found.options.find((o) => o.score !== undefined && o.score > 0);
        if (correctOpt) setCorrectOptId(correctOpt.id);
      }
    }
  }, [questionId]);

  const handleOptionTextChange = (id: string, text: string) => {
    setOptions((prev) => prev.map((opt) => (opt.id === id ? { ...opt, text } : opt)));
  };

  const handleAddOption = () => {
    if (options.length >= 8) return;
    const nextLabel = String.fromCharCode(65 + options.length);
    setOptions((prev) => [...prev, { id: `opt-${nextLabel.toLowerCase()}`, label: nextLabel, text: '', score: 0 }]);
  };

  const handleRemoveOption = (id: string) => {
    if (options.length <= 2) return;
    const reLabeled = options
      .filter((o) => o.id !== id)
      .map((o, idx) => ({ ...o, label: String.fromCharCode(65 + idx) }));
    setOptions(reLabeled);
    if (correctOptId === id && reLabeled.length > 0) {
      setCorrectOptId(reLabeled[0].id);
    }
  };

  const handleMultiOptionTextChange = (id: string, text: string) => {
    setMultiOptions((prev) => prev.map((opt) => (opt.id === id ? { ...opt, text } : opt)));
  };

  const handleAddMultiOption = () => {
    if (multiOptions.length >= 8) return;
    const nextIdx = multiOptions.length + 1;
    setMultiOptions((prev) => [...prev, { id: `multi-${nextIdx}`, label: String(nextIdx), text: '', score: 0 }]);
  };

  const handleRemoveMultiOption = (id: string) => {
    if (multiOptions.length <= 2) return;
    const reLabeled = multiOptions
      .filter((o) => o.id !== id)
      .map((o, idx) => ({ ...o, label: String(idx + 1) }));
    setMultiOptions(reLabeled);
    setCorrectMultiOptIds((prev) => prev.filter((item) => item !== id));
  };

  const handleToggleCorrectMultiOpt = (id: string) => {
    setCorrectMultiOptIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleDiscTextChange = (id: string, text: string) => {
    setDiscOptions((prev) => prev.map((opt) => (opt.id === id ? { ...opt, text } : opt)));
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setFormError('');

    if (!questionText.trim()) {
      setFormError('Silakan isi pertanyaan / butir soal.');
      return;
    }

    let finalOptions: QuestionOption[] = [];
    let essayKeywords: string[] | undefined;

    if (questionType === 'disc_quadrant') {
      if (discOptions.some((o) => !o.text.trim())) {
        setFormError('Lengkapi keempat pilihan pernyataan untuk kuadran DISC (D, I, S, C).');
        return;
      }
      finalOptions = discOptions;
    } else if (questionType === 'multiple_choice' || questionType === 'multiple_choice_4') {
      if (options.some((o) => !o.text.trim())) {
        setFormError('Lengkapi teks untuk setiap opsi pilihan ganda yang disediakan.');
        return;
      }
      finalOptions = options.map((opt) => ({
        ...opt,
        score: opt.id === correctOptId ? 10 : 0,
      }));
    } else if (questionType === 'multiple_answers') {
      if (multiOptions.some((o) => !o.text.trim())) {
        setFormError('Lengkapi teks untuk setiap opsi nomor Multi Jawaban yang disediakan.');
        return;
      }
      if (correctMultiOptIds.length === 0) {
        setFormError('Pilih minimal 1 nomor opsi sebagai kunci jawaban yang benar.');
        return;
      }
      finalOptions = multiOptions.map((opt) => ({
        ...opt,
        score: correctMultiOptIds.includes(opt.id) ? 10 : 0,
      }));
    } else if (questionType === 'essay') {
      if (!essayAnswerText.trim()) {
        setFormError('Harap isi kolom Jawaban acuan dari HR.');
        return;
      }
      essayKeywords = isKeywordEnabled ? detectedKeywords : undefined;
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const savedQuestion: TestQuestion = {
      id: existingQuestion ? existingQuestion.id : `custom-bank-${Date.now()}`,
      number: existingQuestion ? existingQuestion.number : 1,
      category,
      questionText: questionText.trim(),
      questionType,
      options: finalOptions,
      correctOptionId:
        questionType === 'multiple_choice' || questionType === 'multiple_choice_4' ? correctOptId : undefined,
      correctOptionIds: questionType === 'multiple_answers' ? correctMultiOptIds : undefined,
      essayKeywords,
      essaySampleAnswer: questionType === 'essay' ? essayAnswerText.trim() : undefined,
      isKeywordEnabled: questionType === 'essay' ? isKeywordEnabled : undefined,
      tags: tags.length > 0 ? tags : ['HRMatrix Bank'],
      difficulty: existingQuestion?.difficulty || 'Sedang',
    };

    saveQuestionToBank(savedQuestion);
    navigate('/assessment/bank-soal');
  };

  const handleDelete = () => {
    if (!existingQuestion) return;
    deleteQuestionFromBank(existingQuestion.id);
    navigate('/assessment/bank-soal', { replace: true });
  };

  if (notFound) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center p-8 text-center">
        <HideBottomNav />
        <PageHeaderTitle
          title="Soal Tidak Ada"
          subtitle="Bank soal asesmen"
          onBack={() => navigate('/assessment/bank-soal')}
          hideHamburger={true}
        />
        <AlertCircle className="w-12 h-12 text-slate-400 mb-3" />
        <h2 className="text-base font-bold text-slate-800">Butir soal tidak ditemukan</h2>
        <button
          type="button"
          onClick={() => navigate('/assessment/bank-soal')}
          className="mt-4 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 cursor-pointer"
        >
          Kembali ke Bank Soal
        </button>
      </div>
    );
  }

  return (
    <div className="w-full flex-1 flex flex-col space-y-5">
      <HideBottomNav />
      <PageHeaderTitle
        title={isEditMode ? 'Edit Butir Soal' : 'Buat Butir Soal'}
        subtitle="Bank soal tes psikometri"
        onBack={() => navigate('/assessment/bank-soal')}
        hideHamburger={true}
      />

      {isEditMode && (
        <FormHeaderActions
          onDelete={() => setConfirmingDelete(true)}
          confirmingDelete={confirmingDelete}
          onConfirmDelete={handleDelete}
          onCancelDelete={() => setConfirmingDelete(false)}
          deleteTitle="Hapus Soal"
        />
      )}

      <FormSaveBar
        label={isEditMode ? 'Simpan Perubahan Soal' : 'Simpan Soal ke Bank'}
        onClick={() => handleSave()}
      />

      <form onSubmit={handleSave} className="w-full space-y-5 text-xs text-slate-700">
        {formError && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-medium">
            {formError}
          </div>
        )}

        <FormSectionCard title="Informasi & Pertanyaan">
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Kategori Soal
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as TestCategory)}
                  className="w-full h-9 text-xs border border-slate-200 rounded-xl px-3 bg-[#f3f6fa] font-medium focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="personality">Psikotes &amp; DISC</option>
                  <option value="cognitive">Logika &amp; Kognitif (TPA)</option>
                  <option value="situational">Studi Kasus &amp; Etika (SJT)</option>
                  <option value="language">Bahasa Inggris Bisnis</option>
                  <option value="leadership">Kepemimpinan &amp; Manajerial</option>
                  <option value="technical">Keahlian Teknis</option>
                </select>
              </div>

              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Format / Tipe Jawaban <span className="text-red-500">*</span>
                </label>
                <select
                  value={questionType}
                  onChange={(e) => setQuestionType(e.target.value as QuestionType)}
                  className="w-full h-9 text-xs border border-slate-200 rounded-xl px-3 bg-[#f3f6fa] font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900"
                >
                  <option value="disc_quadrant">Kuadran DISC (Paling &amp; Kurang)</option>
                  <option value="multiple_choice">Pilihan Ganda (Tunggal: A, B, C, D...)</option>
                  <option value="multiple_answers">Multi Jawaban (Nomor 1, 2, 3... Kunci &gt; 1)</option>
                  <option value="essay">Esai (Prediksi Match Kata Kunci)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Pertanyaan / Butir Soal <span className="text-red-500">*</span>
              </label>
              <Textarea
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                Tag / Kata Kunci (Pisahkan dengan koma)
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                className="w-full h-9 text-xs border border-slate-200 rounded-xl px-3 bg-[#f3f6fa] focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>
        </FormSectionCard>

        {(questionType === 'multiple_choice' || questionType === 'multiple_choice_4') && (
          <FormSectionCard
            title={`Opsi Pilihan Ganda (${options.length} Opsi)`}
            rightAction={
              options.length < 8 ? (
                <button
                  type="button"
                  onClick={handleAddOption}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Opsi ({String.fromCharCode(65 + options.length)})</span>
                </button>
              ) : undefined
            }
          >
            <div className="space-y-2.5">
              <p className="text-[11px] text-slate-500">
                Klik huruf di sebelah kiri untuk menetapkan kunci jawaban yang benar.
              </p>
              {options.map((opt) => (
                <div key={opt.id} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCorrectOptId(opt.id)}
                    className={`w-8 h-8 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      correctOptId === opt.id
                        ? 'bg-emerald-600 text-white shadow-2xs'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                    title={correctOptId === opt.id ? 'Kunci Jawaban Benar' : 'Pilih sebagai kunci jawaban'}
                  >
                    {opt.label}
                  </button>

                  <input
                    type="text"
                    aria-label={`Opsi ${opt.label}`}
                    value={opt.text}
                    onChange={(e) => handleOptionTextChange(opt.id, e.target.value)}
                    className="flex-1 h-9 text-xs border border-slate-200 rounded-xl px-3 bg-[#f3f6fa] focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />

                  {correctOptId === opt.id && (
                    <span className="hidden sm:inline text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-lg shrink-0">
                      Kunci Benar
                    </span>
                  )}

                  {options.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveOption(opt.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                      title="Hapus opsi ini"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </FormSectionCard>
        )}

        {questionType === 'multiple_answers' && (
          <FormSectionCard
            title={`Opsi Multi Jawaban (${multiOptions.length} Opsi)`}
            rightAction={
              multiOptions.length < 8 ? (
                <button
                  type="button"
                  onClick={handleAddMultiOption}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Opsi ({multiOptions.length + 1})</span>
                </button>
              ) : undefined
            }
          >
            <div className="space-y-2.5">
              <p className="text-[11px] text-slate-500">
                Pilih satu atau lebih nomor sebagai kunci jawaban benar ({correctMultiOptIds.length} terpilih).
              </p>
              {multiOptions.map((opt) => {
                const isSelected = correctMultiOptIds.includes(opt.id);
                return (
                  <div key={opt.id} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleToggleCorrectMultiOpt(opt.id)}
                      className={`w-8 h-8 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-600 text-white shadow-2xs'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>

                    <input
                      type="text"
                      aria-label={`Opsi ${opt.label}`}
                      value={opt.text}
                      onChange={(e) => handleMultiOptionTextChange(opt.id, e.target.value)}
                      className="flex-1 h-9 text-xs border border-slate-200 rounded-xl px-3 bg-[#f3f6fa] focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />

                    {isSelected && (
                      <span className="hidden sm:inline text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-lg shrink-0">
                        Kunci Benar
                      </span>
                    )}

                    {multiOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveMultiOption(opt.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                        title="Hapus opsi ini"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </FormSectionCard>
        )}

        {questionType === 'disc_quadrant' && (
          <FormSectionCard title="Pernyataan Karakter Kerja DISC">
            <div className="space-y-2.5">
              {discOptions.map((opt) => (
                <div key={opt.id} className="flex items-center gap-2">
                  <span className="min-w-28 px-2.5 h-8 rounded-lg bg-purple-50 text-purple-700 border border-purple-200 font-bold text-[11px] flex items-center justify-center shrink-0">
                    {opt.discType} · {opt.trait}
                  </span>
                  <input
                    type="text"
                    aria-label={`Pernyataan ${opt.trait} (${opt.discType})`}
                    value={opt.text}
                    onChange={(e) => handleDiscTextChange(opt.id, e.target.value)}
                    className="flex-1 h-9 text-xs border border-slate-200 rounded-xl px-3 bg-[#f3f6fa] focus:outline-none focus:ring-1 focus:ring-purple-500"
                  />
                </div>
              ))}
            </div>
          </FormSectionCard>
        )}

        {questionType === 'essay' && (
          <FormSectionCard title="Jawaban Acuan & Deteksi Kata Kunci">
            <div className="space-y-3.5">
              <div>
                <label className="block mb-1 text-[11px] font-normal text-slate-600/75">
                  Jawaban Acuan <span className="text-red-500">*</span>
                </label>
                <Textarea
                  value={essayAnswerText}
                  onChange={(e) => setEssayAnswerText(e.target.value)}
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-slate-800 block">
                    Aktifkan Keyword (Deteksi Kata Kunci)
                  </span>
                  <p className="text-[11px] text-slate-500 leading-snug">
                    {isKeywordEnabled
                      ? 'Mendeteksi kata kunci utama & mengabaikan kata penghubung/imbuhan.'
                      : 'Keyword nonaktif: Jawaban kandidat harus persis sama dengan teks Jawaban di atas.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsKeywordEnabled(!isKeywordEnabled)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                    isKeywordEnabled ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-200 ${
                      isKeywordEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {isKeywordEnabled && (
                <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-200 space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
                      <span className="text-xs font-bold text-blue-900">
                        Kata Kunci Terdeteksi ({detectedKeywords.length} Kata)
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-blue-200/90 min-h-[48px] flex items-center">
                    {detectedKeywords.length > 0 ? (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {detectedKeywords.map((kw, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-0.5 bg-blue-50 text-blue-800 rounded-md text-xs font-semibold border border-blue-200"
                          >
                            #{kw}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">
                        Ketikkan jawaban deskriptif di atas untuk mendeteksi kata kunci otomatis...
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </FormSectionCard>
        )}
      </form>
    </div>
  );
};

export default QuestionFormPage;
