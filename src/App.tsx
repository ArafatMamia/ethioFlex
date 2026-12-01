import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { Browse } from "./pages/Browse";
import { Explore } from "./pages/Explore";
import { Search } from "./pages/Search";
import { TitleDetail } from "./pages/TitleDetail";
import { Watch } from "./pages/Watch";
import { MyList } from "./pages/MyList";
import { About } from "./pages/About";
import { Creators } from "./pages/Creators";
import { SubmitFilm } from "./pages/SubmitFilm";
import { NotFound } from "./pages/NotFound";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="browse" element={<Browse />} />
        <Route path="explore" element={<Explore />} />
        <Route path="search" element={<Search />} />
        <Route path="title/:id" element={<TitleDetail />} />
        <Route path="watch/:id" element={<Watch />} />
        <Route path="list" element={<MyList />} />
        <Route path="about" element={<About />} />
        <Route path="creators" element={<Creators />} />
        <Route path="submit" element={<SubmitFilm />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
