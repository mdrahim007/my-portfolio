import { memo } from 'react';
import { person } from '../data/profile';

function Footer() {
  return (
    <footer className="foot">
      <div className="wrap foot__inner">
        <p>
          © {new Date().getFullYear()} {person.name}, {person.title} in Dhaka.
        </p>
        <a href="#top">Back to top</a>
      </div>
    </footer>
  );
}

export default memo(Footer);
