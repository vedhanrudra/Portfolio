// All portfolio text lives here. Keep it matched with your resume.
export const profile = {
  name: 'Vedhan Rudra',
  role: 'Frontend developer, React.js and Next.js',
  email: 'rudravedhan2002@gmail.com',
  phone: '+91-9313945584',
  github: 'https://github.com/vedhanrudra',
  linkedin: 'https://www.linkedin.com/in/vedhan-rudra/',
  resume: 'Vedhan_Rudra_CV.pdf',
  summary:
    'I specialize in React.js, Next.js and JavaScript, and have contributed to a production ERP for jewellery businesses and a pharmacy e-commerce application. I am open to junior front-end roles and internships.',
}

export const skills = [
  { name: 'Frontend', color: '#4f6bff', items: ['React.js', 'Next.js', 'Redux Toolkit', 'JavaScript', 'HTML5', 'CSS3', 'Tailwind CSS'] },
  { name: 'Backend and APIs', color: '#10b58c', items: ['Node.js', 'Express.js', 'REST API integration', 'OpenAI API', 'Gemini API'] },
  { name: 'Database', color: '#f0a322', items: ['MongoDB', 'SQL'] },
  { name: 'Tools', color: '#e23d7a', items: ['Git', 'GitHub', 'Postman', 'Docker', 'Vercel', 'VS Code'] },
  { name: 'AI tools', color: '#9b5cf0', items: ['Claude', 'ChatGPT', 'GitHub Copilot', 'Gemini', 'Cursor'] },
]

export const projects = [
  {
    id: 'ledger',
    title: 'SocioLedger, a jewellery ERP',
    where: 'Aanyor Technologies',
    stack: 'React.js, Next.js, JavaScript, Redux, Tailwind CSS',
    points: [
      'Contributed to production ERP modules for ledger management, vouchers, reports and master data.',
      'Worked on feature enhancements, responsive UI improvements, API integration and production bug fixes.',
    ],
  },
  {
    id: 'pharmacy',
    title: 'Pharmacy e-commerce with admin dashboard',
    where: 'Freelance team project',
    stack: 'React.js, JavaScript, API integration, backend development',
    points: [
      'Built customer-facing shopping UI, responsive design, and product listing and detail views with the team.',
      'Worked on cart functionality and contributed to the admin dashboard, API integration and backend.',
    ],
  },
  {
    id: 'cricket',
    title: 'CricVerse, a cricket score manager',
    where: 'College project',
    stack: 'Next.js, React.js, JavaScript, Tailwind CSS, MongoDB',
    points: [
      'Developed a full-stack score management system with AI-powered features and responsive interfaces.',
      'Implemented player, match, tournament and score management, API integration and MongoDB data structures.',
    ],
  },
]

export const experience = [
  {
    role: 'Independent Frontend Developer',
    place: 'Freelance client projects',
    when: 'July 2026 to November 2026',
    points: [
      'Collaborated with a development partner on a client-facing web application, contributing to frontend implementation and responsive UI.',
      'Contributed to a pharmacy e-commerce application in React.js, including shopping interfaces and an admin dashboard.',
      'Worked with the team on API integration and backend development.',
    ],
  },
  {
    role: 'Frontend Developer',
    place: 'Aanyor Technologies, Surat, Gujarat',
    when: 'September 2025 to July 2026',
    points: [
      'Contributed to SocioLedger, a production ERP for businesses in the jewellery industry.',
      'Built and enhanced responsive interfaces using React.js, Next.js, JavaScript, Redux and Tailwind CSS.',
      'Implemented features across ledger, voucher, reporting and master-data modules.',
      'Worked on API integration, backend logic, SQL queries and database operations, using AI assistance where appropriate.',
      'Investigated and fixed issues with developers, QA engineers and designers in an Agile team.',
    ],
  },
]

export const education = [
  { degree: 'Master of Computer Applications (MCA)', school: 'Bhagwan Mahavir University', when: '2024 to 2026', score: 'CGPA 8.19' },
  { degree: 'Bachelor of Computer Applications (BCA)', school: 'Veer Narmad South Gujarat University', when: '2021 to 2024', score: 'CGPA 7.05' },
]
