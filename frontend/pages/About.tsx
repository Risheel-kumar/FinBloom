
import React from 'react';
import Card from '../components/ui/Card';
import { FinBloomLogo } from '../constants';

const teamMembers = [
  { name: 'John Doe', role: 'Lead AI Engineer', img: 'https://picsum.photos/seed/john/200' },
  { name: 'Jane Smith', role: 'Frontend Architect', img: 'https://picsum.photos/seed/jane/200' },
  { name: 'Mike Johnson', role: 'UX/UI Designer', img: 'https://picsum.photos/seed/mike/200' },
  { name: 'Emily Brown', role: 'Financial Analyst', img: 'https://picsum.photos/seed/emily/200' },
  { name: 'Chris Lee', role: 'Backend Specialist', img: 'https://picsum.photos/seed/chris/200' },
];

const About: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 text-center">
      <Card>
        <FinBloomLogo className="h-16 mx-auto text-emerald-green" />
        <h1 className="mt-4 text-4xl font-extrabold text-slate-dark dark:text-brand-white">About FinBloom</h1>
      </Card>
      
      <Card>
        <h2 className="text-2xl font-bold text-slate-dark dark:text-brand-white">Our Mission</h2>
        <p className="mt-4 text-lg text-slate-dark dark:text-slate-light">
          FinBloom leverages knowledge-grounded AI for real-time financial analysis. Our mission is to democratize financial intelligence, making sophisticated market insights accessible to everyone, from novice investors to seasoned professionals.
        </p>
      </Card>

      <Card>
        <h2 className="text-2xl font-bold text-slate-dark dark:text-brand-white">Meet the Team</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 mt-6">
          {teamMembers.map(member => (
            <div key={member.name}>
              <img src={member.img} alt={member.name} className="w-24 h-24 rounded-full mx-auto object-cover border-4 border-emerald-green/50" />
              <h4 className="mt-4 font-bold text-slate-dark dark:text-brand-white">{member.name}</h4>
              <p className="text-sm text-slate-dark dark:text-slate-light">{member.role}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="text-2xl font-bold text-slate-dark dark:text-brand-white">Get in Touch</h2>
        <p className="mt-2 text-slate-dark dark:text-slate-light">
            Have questions or feedback? We'd love to hear from you.
        </p>
        <div className="mt-4 flex justify-center gap-4">
            <a href="mailto:contact@finbloom.com" className="font-semibold text-emerald-green hover:underline">contact@finbloom.com</a>
        </div>
      </Card>
    </div>
  );
};

export default About;
