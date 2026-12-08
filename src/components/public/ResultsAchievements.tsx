'use client';

import React from 'react';
import { Award, Trophy, TrendingUp, Target, Star, GraduationCap, BookOpen, Users } from 'lucide-react';

interface ExamData {
  top100: number;
  top500: number;
  top1000: number;
  qualified: number;
}

interface YearAchievement {
  year: string;
  jeeAdvanced: ExamData;
  neet: ExamData;
  mhtCet: ExamData;
}

const achievements: YearAchievement[] = [
  {
    year: '2024',
    jeeAdvanced: { top100: 3, top500: 12, top1000: 28, qualified: 156 },
    neet: { top100: 2, top500: 8, top1000: 22, qualified: 198 },
    mhtCet: { top100: 5, top500: 18, top1000: 45, qualified: 234 },
  },
  {
    year: '2023',
    jeeAdvanced: { top100: 2, top500: 9, top1000: 24, qualified: 142 },
    neet: { top100: 1, top500: 6, top1000: 18, qualified: 176 },
    mhtCet: { top100: 4, top500: 15, top1000: 38, qualified: 212 },
  },
  {
    year: '2022',
    jeeAdvanced: { top100: 1, top500: 7, top1000: 19, qualified: 128 },
    neet: { top100: 2, top500: 5, top1000: 15, qualified: 158 },
    mhtCet: { top100: 3, top500: 12, top1000: 32, qualified: 189 },
  },
];

const toppers = [
  { name: 'Aarav Deshmukh', exam: 'JEE Advanced 2024', rank: 'AIR 487', course: '11th-12th JEE', batch: 'Morning Prime' },
  { name: 'Priya Kulkarni', exam: 'NEET-UG 2024', rank: 'AIR 1,234', course: '11th-12th NEET', batch: 'Morning Prime' },
  { name: 'Rohan Patil', exam: 'MHT-CET 2024', rank: 'State Rank 89', course: '12th MHT-CET', batch: 'Afternoon Scholar' },
  { name: 'Sneha Joshi', exam: 'JEE Main 2024', rank: '99.97 %ile', course: '11th-12th JEE', batch: 'Morning Prime' },
  { name: 'Aditya More', exam: 'NEET-UG 2024', rank: 'AIR 2,847', course: 'Repeater Target', batch: 'Target Batch' },
  { name: 'Kavya Shah', exam: 'MHT-CET 2024', rank: 'State Rank 156', course: '12th MHT-CET', batch: 'Afternoon Scholar' },
];

const foundationAchievements = [
  { title: 'NTSE Stage-1 Qualifiers', count: '45+', period: 'Last 3 Years', icon: Star },
  { title: 'Olympiad Medalists (ISO/IMO/NSO)', count: '78+', period: 'Last 3 Years', icon: Award },
  { title: 'KVPY Fellows', count: '12', period: 'Last 3 Years', icon: GraduationCap },
  { title: 'Regional Math/Science Fair Winners', count: '34', period: 'Last 3 Years', icon: Target },
];

export function ResultsAchievements() {
  const latest = achievements[0];

  return (
    <section id="results" className="py-20 lg:py-28 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-1.5 text-sm font-semibold text-red-700 mb-4">
            <Trophy className="h-4 w-4" />
            Results & Achievements
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 mb-6">
            Consistent <span className="text-red-700">Excellence</span> Across All Exams
          </h2>
          <p className="text-lg text-slate-600 leading-relaxed">
            Verified results from our students who trusted the PLPC methodology. 
            Every number represents a dream realized through disciplined preparation.
          </p>
        </div>

        {/* Key Stats for Latest Year */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {[
            { label: 'JEE Advanced Qualified', value: latest.jeeAdvanced.qualified, icon: Target, color: 'bg-orange-500' },
            { label: 'NEET-UG Qualified', value: latest.neet.qualified, icon: Award, color: 'bg-green-500' },
            { label: 'MHT-CET Qualified', value: latest.mhtCet.qualified, icon: TrendingUp, color: 'bg-blue-500' },
            { label: 'Total Selections 2024', value: latest.jeeAdvanced.qualified + latest.neet.qualified + latest.mhtCet.qualified, icon: Trophy, color: 'bg-red-600' },
          ].map((stat, i) => (
            <div key={stat.label} className="relative rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs hover:shadow-lg hover:border-red-200 transition-all duration-300">
              <div className="flex items-start gap-4">
                <div className={`flex-shrink-0 h-12 w-12 rounded-xl flex items-center justify-center ${stat.color} text-white`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-3xl sm:text-4xl font-extrabold text-slate-900">{stat.value}+</div>
                  <div className="text-sm text-slate-600 mt-1">{stat.label}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Detailed Year-wise Results */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden mb-12">
          <div className="px-6 py-5 border-b border-slate-200 bg-slate-50">
            <h3 className="text-lg font-bold text-slate-900">Competitive Exam Results — Year-wise Breakdown</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr className="text-left text-xs font-semibold uppercase text-slate-500 border-b border-slate-200">
                  <th className="px-6 py-4 w-24">Year</th>
                  <th className="px-6 py-4">Exam</th>
                  <th className="px-6 py-4 text-center">Top 100</th>
                  <th className="px-6 py-4 text-center">Top 500</th>
                  <th className="px-6 py-4 text-center">Top 1000</th>
                  <th className="px-6 py-4 text-center">Total Qualified</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {achievements.map((yearData, yi) => (
                  <React.Fragment key={yearData.year}>
                    {(['JEE Advanced', 'NEET-UG', 'MHT-CET'] as const).map((exam, ei) => {
                      const examKeyMap: Record<string, Exclude<keyof YearAchievement, 'year'>> = {
                        'JEE Advanced': 'jeeAdvanced',
                        'NEET-UG': 'neet',
                        'MHT-CET': 'mhtCet',
                      };
                      const key = examKeyMap[exam];
                      const data = yearData[key] as ExamData;
                      return (
                        <tr key={`${yearData.year}-${exam}`} className={`${ei === 0 ? 'bg-slate-50/50' : ''} hover:bg-slate-50/30 transition-colors`}>
                          <td className="px-6 py-3 font-mono font-bold text-slate-900">{ei === 0 ? yearData.year : ''}</td>
                          <td className="px-6 py-3 font-medium text-slate-900">{exam}</td>
                          <td className="px-6 py-3 text-center font-semibold text-red-700">{data.top100}</td>
                          <td className="px-6 py-3 text-center font-semibold text-orange-700">{data.top500}</td>
                          <td className="px-6 py-3 text-center font-semibold text-amber-700">{data.top1000}</td>
                          <td className="px-6 py-3 text-center font-bold text-emerald-700">{data.qualified}</td>
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Toppers Showcase */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-2xl font-bold text-slate-900">Our Toppers 2024</h3>
              <p className="text-slate-600 mt-1">Students who exemplify the PLPC spirit of excellence</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {toppers.map((topper, i) => (
              <div 
                key={topper.name} 
                className="group relative rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:shadow-xl hover:border-red-200 hover:-translate-y-1 transition-all duration-300"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="absolute top-4 right-4 h-16 w-16 bg-gradient-to-br from-red-100/50 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 h-14 w-14 rounded-xl bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center text-white">
                    <Trophy className="h-7 w-7" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-lg font-bold text-slate-900">{topper.name}</span>
                      <span className="px-2 py-0.5 rounded bg-red-100 text-red-700 text-xs font-bold">Topper</span>
                    </div>
                    <div className="text-sm font-medium text-red-700 mb-1">{topper.exam}</div>
                    <div className="text-sm text-slate-600 mb-1">Rank: <span className="font-semibold text-slate-900">{topper.rank}</span></div>
                    <div className="text-xs text-slate-500 flex flex-wrap gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-100">{topper.course}</span>
                      <span className="px-2 py-0.5 rounded bg-slate-100">{topper.batch}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Foundation Achievements */}
        <div className="rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 p-8 sm:p-10 text-white relative overflow-hidden mb-12">
          <div 
            className="absolute inset-0 opacity-50" 
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 36v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 6V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              backgroundSize: '60px 60px',
            }} 
          />
          <div className="relative">
            <div className="text-center mb-10">
              <span className="inline-flex items-center gap-2 rounded-full bg-amber-500/20 border border-amber-400/30 px-4 py-1.5 text-sm font-semibold text-amber-300 mb-4">
                <Star className="h-4 w-4" />
                Foundation Excellence (8th–10th)
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold">Building Champions Early</h3>
              <p className="mt-2 text-slate-300 max-w-2xl mx-auto">Foundation students achieving national recognition before senior secondary</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {foundationAchievements.map((achievement, i) => (
                <div 
                  key={achievement.title} 
                  className="group relative rounded-xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 hover:border-amber-500/30 transition-all duration-300 text-center"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div className={`relative flex-shrink-0 h-14 w-14 rounded-xl flex items-center justify-center mx-auto mb-4 text-amber-400 group-hover:bg-amber-500/20 group-hover:text-white transition-colors duration-300`}>
                    <achievement.icon className="h-7 w-7" />
                  </div>
                  <div className="text-3xl font-extrabold text-white mb-1">{achievement.count}</div>
                  <div className="text-sm text-slate-300 mb-1">{achievement.title}</div>
                  <div className="text-xs text-slate-400">{achievement.period}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-center">
          <p className="text-sm text-amber-900">
            <span className="font-semibold">Note:</span> Results shown are verified outcomes of PLPC classroom program students. 
            Individual results may vary. Past performance does not guarantee future results. 
            Data sourced from official exam result declarations and student self-reporting.
          </p>
        </div>
      </div>
    </section>
  );
}