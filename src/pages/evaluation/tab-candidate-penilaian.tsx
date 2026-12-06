import React from 'react';
import { Textarea } from '../../components/ui';
import {
  CheckCircle2,
  FileText,
  Lock,
  Award,
  Sparkles,
  Eye,
  UserCheck,
  Star,
  ListChecks,
  ChevronDown,
} from 'lucide-react';
import { CandidateEvaluation, HiringDecisionStatus } from './types';
import { InterviewChecklistItem, InterviewStage, RecommendationStatus } from '../interview/types';

interface TabCandidatePenilaianProps {
  currentCandidate: CandidateEvaluation;
  decisionStatus: HiringDecisionStatus;
  setDecisionStatus: (status: HiringDecisionStatus) => void;
  screeningScore: number;
  assessmentScore: number;
  interviewScore: number;
  interviewStars: number;
  interviewStage: InterviewStage;
  setInterviewStage: (stage: InterviewStage) => void;
  interviewerName: string;
  setInterviewerName: (name: string) => void;
  interviewRecommendation: RecommendationStatus;
  setInterviewRecommendation: (rec: RecommendationStatus) => void;
  interviewChecklists: InterviewChecklistItem[];
  interviewStrengths: string;
  setInterviewStrengths: (val: string) => void;
  interviewAreasToProbe: string;
  setInterviewAreasToProbe: (val: string) => void;
  isInterviewRubricOpen: boolean;
  setIsInterviewRubricOpen: React.Dispatch<React.SetStateAction<boolean>>;
  computedFinalScore: number;
  recruiterNotes: string;
  setRecruiterNotes: (val: string) => void;
  onOpenTestReport: () => void;
  onSetStarRating: (stars: number) => void;
  onUpdateChecklistScore: (itemId: string, newScore: number) => void;
  onUpdateChecklistNotes: (itemId: string, newNotes: string) => void;
}

export const TabCandidatePenilaian: React.FC<TabCandidatePenilaianProps> = ({
  currentCandidate,
  decisionStatus,
  setDecisionStatus,
  screeningScore,
  assessmentScore,
  interviewScore,
  interviewStars,
  interviewStage,
  setInterviewStage,
  interviewerName,
  setInterviewerName,
  interviewRecommendation,
  setInterviewRecommendation,
  interviewChecklists,
  interviewStrengths,
  setInterviewStrengths,
  interviewAreasToProbe,
  setInterviewAreasToProbe,
  isInterviewRubricOpen,
  setIsInterviewRubricOpen,
  computedFinalScore,
  recruiterNotes,
  setRecruiterNotes,
  onOpenTestReport,
  onSetStarRating,
  onUpdateChecklistScore,
  onUpdateChecklistNotes,
}) => {
  return (
    <div className="space-y-6">
      {/* Status Keputusan & Total Skor Strip */}
      <div className="pb-5 border-b border-slate-200 grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-4 items-end">
        <div className="space-y-2">
          <label className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <CheckCircle2 className="w-4 h-4 text-blue-600" />
            <span>Status Keputusan Rekrutmen</span>
          </label>
          <select
            value={decisionStatus}
            onChange={(e) => setDecisionStatus(e.target.value as HiringDecisionStatus)}
            className="w-full h-11 px-4 bg-[#f3f6fa] border border-slate-200 rounded-xl text-sm font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
          >
            <option value="Dalam Evaluasi">Dalam Evaluasi (Under Review)</option>
            <option value="Lolos (Hired)">Lolos (Hired) - Diterima Bekerja</option>
            <option value="Offering Sent">Offering Sent - Penawaran Gaji Dikirim</option>
            <option value="Talent Pool">Talent Pool - Disimpan untuk Cadangan</option>
            <option value="Ditolak">Ditolak (Rejected)</option>
          </select>
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-4 px-4 py-2.5 bg-blue-50/70 border border-blue-200/80 rounded-xl">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-blue-600 shrink-0" />
            <div>
              <span className="text-xs font-bold text-blue-900 block">Skor Akhir Otomatis</span>
              <span className="text-[11px] text-blue-700">Bobot terstandar</span>
            </div>
          </div>
          <span className="text-xl font-black text-blue-700 tabular-nums">{computedFinalScore}%</span>
        </div>
      </div>

      {/* 3 Editorial Assessment Sections */}
      <div className="divide-y divide-slate-200">
        {/* Section 1: Screening ATS */}
        <section className="pb-6 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-200/70">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">1. Screening ATS (Ekstraksi Resume)</h4>
                <span className="text-[11px] text-slate-500 font-medium tabular-nums">Bobot Komponen: {currentCandidate.weights?.screening || 25}%</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold border border-slate-200 flex items-center gap-1">
                <Lock className="w-3 h-3 text-slate-500" />
                <span>Nilai Tetap</span>
              </span>
              <span className="text-lg font-black text-blue-700 tabular-nums">{screeningScore}%</span>
            </div>
          </div>

          <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${screeningScore}%` }} />
          </div>

          <p className="text-xs text-slate-500">
            Nilai Screening ATS terhitung secara permanen dari ekstraksi kecocokan kata kunci CV kandidat terhadap kualifikasi lowongan.
          </p>
        </section>

        {/* Section 2: Tes Online */}
        <section className="py-6 space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-purple-50 text-purple-700 border border-purple-200/70">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">2. Tes Online (Online Assessment)</h4>
                <span className="text-[11px] text-slate-500 font-medium tabular-nums">Bobot Komponen: {currentCandidate.weights?.assessment || 35}%</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold border border-slate-200 flex items-center gap-1">
                <Lock className="w-3 h-3 text-slate-500" />
                <span>Nilai Tetap</span>
              </span>
              <span className="text-lg font-black text-purple-700 tabular-nums">{assessmentScore}%</span>
            </div>
          </div>

          {/* Detail Paket Asesmen & Hasil Pengerjaan */}
          <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">Nama Paket Asesmen</div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900 flex items-center gap-1.5 mt-0.5">
                  <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>{currentCandidate.testPackageName || 'Asesmen Kepemimpinan & Potensi Logis'}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onOpenTestReport}
                className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shrink-0 self-start sm:self-auto"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Cek Ulang Hasil Tes</span>
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div>
                <dt className="text-slate-500">Durasi Pengerjaan</dt>
                <dd className="font-bold text-slate-900 tabular-nums">{currentCandidate.testDurationMinutes || 35} Menit</dd>
              </div>
              <div>
                <dt className="text-slate-500">Tanggal Selesai</dt>
                <dd className="font-bold text-slate-900 tabular-nums">{currentCandidate.testCompletedAt || '2026-10-04'}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Status</dt>
                <dd className="text-emerald-700 font-bold">Lulus Kualifikasi Tes</dd>
              </div>
            </dl>
          </div>

          <p className="text-xs text-slate-500">
            Hasil Tes Online sifatnya tetap berdasarkan skor ujian otomatis kandidat pada platform asesmen.
          </p>
        </section>

        {/* Section 3: Penilaian Interview & Wawancara */}
        <section className="pt-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-amber-50 text-amber-700 border border-amber-200/70">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900">3. Penilaian Wawancara (Interview)</h4>
                <span className="text-[11px] text-slate-500 font-medium tabular-nums">Bobot Komponen: {currentCandidate.weights?.interview || 40}%</span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-lg font-black text-amber-700 tabular-nums">{interviewScore}%</span>
              <span className="text-[10px] text-slate-500 block font-semibold">Skor Wawancara</span>
            </div>
          </div>

          {/* Sesi & Evaluator Info Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-white border border-slate-200 rounded-xl text-xs">
            <div>
              <span className="block text-[11px] font-normal text-slate-600/75">Tahap Wawancara</span>
              <select
                value={interviewStage}
                onChange={(e) => setInterviewStage(e.target.value as InterviewStage)}
                className="w-full mt-1 bg-[#f3f6fa] border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
              >
                <option value="HR Screening Interview">HR Screening Interview</option>
                <option value="User / Technical Interview">User / Technical Interview</option>
                <option value="Final Interview / Direksi">Final Interview / Direksi</option>
              </select>
            </div>

            <div>
              <span className="block text-[11px] font-normal text-slate-600/75">Pewawancara / Evaluator</span>
              <input
                type="text"
                value={interviewerName}
                onChange={(e) => setInterviewerName(e.target.value)}
                placeholder=""
                className="w-full mt-1 bg-[#f3f6fa] border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>

            <div>
              <span className="block text-[11px] font-normal text-slate-600/75">Rekomendasi Wawancara</span>
              <select
                value={interviewRecommendation}
                onChange={(e) => setInterviewRecommendation(e.target.value as RecommendationStatus)}
                className="w-full mt-1 bg-[#f3f6fa] border border-slate-200 rounded-lg p-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-amber-500"
              >
                <option value="Sangat Direkomendasikan">Sangat Direkomendasikan</option>
                <option value="Direkomendasikan">Direkomendasikan</option>
                <option value="Dipertimbangkan">Dipertimbangkan / Cadangan</option>
                <option value="Tidak Direkomendasikan">Tidak Direkomendasikan</option>
              </select>
            </div>
          </div>

          {/* Interactive 5-Star Rating Component */}
          <div className="p-4 bg-white border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs sm:text-sm font-bold text-slate-800">
                Rating Bintang Hasil Wawancara (1 - 5 Bintang)
              </div>
              <div className="text-xs font-semibold text-amber-800 mt-0.5">
                {interviewStars === 5 && '5 / 5 Bintang • Sangat Unggul / Exceeds Expectation (100%)'}
                {interviewStars === 4 && '4 / 5 Bintang • Baik & Relevan / Highly Recommended (80%)'}
                {interviewStars === 3 && '3 / 5 Bintang • Cukup / Meets Expectation (60%)'}
                {interviewStars === 2 && '2 / 5 Bintang • Perlu Evaluasi Ulang / Borderline (40%)'}
                {interviewStars === 1 && '1 / 5 Bintang • Kurang Sesuai / Not Recommended (20%)'}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((starNum) => {
                const isActive = starNum <= interviewStars;
                return (
                  <button
                    key={starNum}
                    type="button"
                    onClick={() => onSetStarRating(starNum)}
                    className="p-1 hover:scale-110 active:scale-95 transition-all cursor-pointer focus:outline-none"
                    title={`Pilih ${starNum} Bintang (${starNum * 20}%)`}
                  >
                    <Star
                      className={`w-7 h-7 transition-colors ${
                        isActive
                          ? 'fill-amber-400 text-amber-500'
                          : 'fill-slate-100 text-slate-300 hover:text-amber-300'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Button to toggle 10-aspect rubric checklist */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsInterviewRubricOpen(prev => !prev)}
              className="inline-flex items-center gap-2 text-xs font-bold text-amber-800 hover:text-amber-900 bg-amber-50 hover:bg-amber-100/70 px-3 py-2 rounded-xl border border-amber-200 transition-all cursor-pointer w-fit"
            >
              <ListChecks className="w-4 h-4 text-amber-700" />
              <span>{isInterviewRubricOpen ? 'Tutup Rubrik & 10 Aspek Penilaian' : 'Buka Rubrik & 10 Aspek Penilaian Detail'}</span>
              <ChevronDown className={`w-3.5 h-3.5 text-amber-700 transition-transform duration-200 ${isInterviewRubricOpen ? 'rotate-180' : ''}`} />
            </button>
            <span className="text-[11px] text-slate-500 tabular-nums">
              {interviewChecklists.filter(c => c.score >= 4).length} dari {interviewChecklists.length} aspek bernilai tinggi
            </span>
          </div>

          {/* Expandable 10-Aspect Rubric Checklist */}
          {isInterviewRubricOpen && (
            <div className="space-y-4 pt-3 border-t border-slate-200">
              <div className="divide-y divide-slate-200 border-y border-slate-200 bg-white">
                {interviewChecklists.map((item, idx) => (
                  <div 
                    key={item.id}
                    className="py-3.5 space-y-2"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {item.category}
                          </span>
                          <span className="text-xs font-bold text-slate-900">
                            {idx + 1}. {item.label}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {item.description}
                        </p>
                      </div>

                      {/* Aspect Rating Stars 1-5 */}
                      <div className="flex items-center gap-1 shrink-0 self-end sm:self-center">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => onUpdateChecklistScore(item.id, s)}
                            className="p-1 hover:scale-110 active:scale-95 transition-all cursor-pointer"
                            title={`Nilai ${s} / 5`}
                          >
                            <Star
                              className={`w-4 h-4 ${
                                s <= item.score
                                  ? 'fill-amber-400 text-amber-500'
                                  : 'fill-slate-100 text-slate-300'
                              }`}
                            />
                          </button>
                        ))}
                        <span className="text-xs font-bold text-slate-700 ml-1.5 min-w-[2.5rem] text-right tabular-nums">
                          {item.score * 20}%
                        </span>
                      </div>
                    </div>

                    {/* Note input per aspect */}
                    <input
                      type="text"
                      value={item.notes}
                      onChange={(e) => onUpdateChecklistNotes(item.id, e.target.value)}
                      placeholder=""
                      className="w-full text-[11px] bg-[#f3f6fa] border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                ))}
              </div>

              {/* Strengths & Areas to Probe */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="space-y-1">
                  <label className="text-[11px] font-normal text-slate-600/75">Kelebihan Utama (Strengths)</label>
                  <input
                    type="text"
                    value={interviewStrengths}
                    onChange={(e) => setInterviewStrengths(e.target.value)}
                    placeholder=""
                    className="w-full text-xs p-2.5 bg-[#f3f6fa] border border-slate-200 rounded-xl text-slate-800 focus:ring-1 focus:ring-amber-500 focus:outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-normal text-slate-600/75">Area Perlu Pendalaman (Areas to Probe)</label>
                  <input
                    type="text"
                    value={interviewAreasToProbe}
                    onChange={(e) => setInterviewAreasToProbe(e.target.value)}
                    placeholder=""
                    className="w-full text-xs p-2.5 bg-[#f3f6fa] border border-slate-200 rounded-xl text-slate-800 focus:ring-1 focus:ring-amber-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Recruiter Notes */}
      <div className="pt-5 border-t border-slate-200 space-y-1.5">
        <label className="flex items-center gap-1.5 text-[11px] font-normal text-slate-600/75">
          <FileText className="w-3.5 h-3.5 text-blue-600" />
          <span>Catatan Khusus Rekruiter & Evaluator</span>
        </label>
        <Textarea
          value={recruiterNotes}
          onChange={(e) => setRecruiterNotes(e.target.value)}
          placeholder=""
        />
      </div>
    </div>
  );
};
