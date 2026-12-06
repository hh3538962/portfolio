import fs from 'node:fs';

export const site = {
  name: 'Muhammad Hassan',
  urduName: 'محمد حسان',
  role: 'Product management · Business analytics',
  email: 'hh3538962@gmail.com',
  linkedin: 'https://www.linkedin.com/in/hassan-ubaid-6831b1212/',
  github: 'https://github.com/hh3538962',
  location: 'Faisalabad, Pakistan',
};

// The CV link only shows when you drop the PDF into /public.
export const cvFile = 'Muhammad-Hassan-CV.pdf';
export const hasCv = fs.existsSync(new URL(`../../public/${cvFile}`, import.meta.url));
