import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import ParseResume from './pages/ParseResume'
import JobMatch from './pages/JobMatch'
import BatchProcess from './pages/BatchProcess'
import About from './pages/About'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/parse" element={<ParseResume />} />
        <Route path="/match" element={<JobMatch />} />
        <Route path="/batch" element={<BatchProcess />} />
        <Route path="/about" element={<About />} />
      </Routes>
    </Layout>
  )
}
