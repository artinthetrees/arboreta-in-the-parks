// import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
// import Home from './pages/Home';
// import Contact from './pages/Contact';

// export default function App() {
//     return (
//         // <BrowserRouter basename="/app1">
//         <BrowserRouter>

//             <nav>
//                 <Link to="/">Home</Link> | <Link to="/contact">Contact</Link>
//             </nav>

//             <Routes>
//                 <Route path="/" element={<Home />} />
//                 <Route path="/contact" element={<Contact />} />
//             </Routes>
//         </BrowserRouter>
//     );
// }

import { BrowserRouter, Routes, Route, NavLink, Link } from 'react-router-dom';
import Home from './pages/Home';
import Contact from './pages/Contact';

export default function App() {
    const navLinkStyles = ({ isActive }) =>
        `px-4 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${isActive
            ? 'bg-blue-50 text-blue-600'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
        }`;

    return (
        <BrowserRouter basename="/arboreta-in-the-parks">
            <header className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-200">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    {/* Brand / App Title */}
                    <Link to="/" className="text-lg font-bold tracking-tight text-slate-900">
                        Arboreta In the Parks
                    </Link>

                    {/* Navigation Links */}
                    <nav className="flex items-center gap-2">
                        <NavLink to="/" end className={navLinkStyles}>
                            Home
                        </NavLink>
                        <NavLink to="/contact" className={navLinkStyles}>
                            Contact
                        </NavLink>
                    </nav>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/contact" element={<Contact />} />
                </Routes>
            </main>
        </BrowserRouter>
    );
}

