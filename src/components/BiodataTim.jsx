import { BarChart3, Code2 } from 'lucide-react';
import Reveal from './Reveal';
import { useTranslation } from '../lib/TranslationContext';
import idoAvatar from '../assets/Ido Refael Siregar.jpeg';
import wilhelmAvatar from '../assets/Wilhelm.png';

export default function BiodataTim() {
  const { t } = useTranslation();

  const contributors = [
    {
      name: 'Ido Refael Siregar',
      role: t('team_p1_role'),
      focus: 'Architecture · Grad-CAM API',
      desc: t('team_p1_desc'),
      stack: ['React', 'Tailwind CSS', 'Flask', 'TensorFlow', 'Supabase', 'Docker'],
      avatar: idoAvatar,
      Icon: Code2,
      mist: true,
    },
    {
      name: 'Wilhelm Samto Tamba',
      role: t('team_p2_role'),
      focus: 'Dataset · Clinical Evaluation',
      desc: t('team_p2_desc'),
      stack: ['Data Analytics', 'Python', 'SQL', 'Model Evaluation'],
      avatar: wilhelmAvatar,
      Icon: BarChart3,
      mist: false,
    },
  ];

  return (
    <section id="team" className="scroll-mt-20">
      <Reveal>
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="inline-flex items-center px-3 py-1 rounded-full border border-[rgba(17,24,39,0.12)] bg-[#F6F8FB] text-xs font-medium text-[#4B5565] mb-3">
            {t('team_pill')}
          </span>
          <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.025em] leading-[1.15] text-[#111827]">
            {t('team_title')}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#4B5565]">
            {t('team_sub')}
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {contributors.map((person, idx) => {
          const RoleIcon = person.Icon;
          return (
            <Reveal key={person.name} delay={idx * 80} className="flex">
              <article
                className={`w-full rounded-2xl border border-[rgba(17,24,39,0.08)] p-6 flex flex-col justify-between gap-5 interactive-card ${
                  person.mist ? 'card-mist-bg' : 'bg-[#F6F8FB]'
                }`}
              >
                <div className="space-y-4">
                  <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-4 flex items-center justify-between gap-4 shadow-[0_2px_8px_rgba(17,24,39,0.03)]">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={person.avatar}
                        alt={person.name}
                        className="w-14 h-14 rounded-xl object-cover border border-[rgba(17,24,39,0.1)] shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="text-base font-semibold text-[#111827] truncate">{person.name}</h3>
                        <span className="inline-block mt-1 px-2.5 py-0.5 rounded-md bg-[#EFF6FF] text-[#2563EB] text-[11px] font-medium">
                          {person.role}
                        </span>
                      </div>
                    </div>
                    <RoleIcon className="w-4 h-4 text-[#6B7487] shrink-0 hidden sm:block" strokeWidth={1.5} />
                  </div>

                  <p className="text-xs leading-relaxed text-[#4B5565]">
                    {person.desc}
                  </p>
                </div>

                <div className="rounded-xl border border-[rgba(17,24,39,0.08)] bg-white p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-[#111827]">{t('team_skill_label')}</span>
                    <span className="font-mono-num text-[#6B7487]">{person.focus}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {person.stack.map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-1 rounded-md bg-[#F6F8FB] border border-[rgba(17,24,39,0.07)] text-[11px] font-mono-num text-[#111827]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
