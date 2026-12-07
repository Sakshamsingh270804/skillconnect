export default function Footer() {
  return (
    <footer className="mt-12 bg-ink text-slate-300">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm">
        <div>
          <p className="font-bold text-white">SkillConnect</p>
          <p className="mt-1 text-slate-400">React, Spring Boot microservices, JWT security and MySQL.</p>
        </div>
        <a
          className="font-semibold text-teal-300 hover:text-teal-200"
          href="https://github.com/Sakshamsingh270804/skillconnect"
          target="_blank"
          rel="noreferrer"
        >
          View source on GitHub
        </a>
      </div>
    </footer>
  );
}
