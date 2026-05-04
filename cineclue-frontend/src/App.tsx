import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/login";
import Register from "./pages/Register";
import Game from "./pages/Game";
import ModeSelector from "./pages/ModeSelector";
import DailyChallenge from "./pages/DailyChallenge";
import History from "./pages/History";
import Leaderboard from "./pages/Leaderboard";
import AdminLayout from "./pages/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import PendingHints from "./pages/admin/PendingHints";
import SearchMedia from "./pages/admin/SearchMedia";
import DiscoverMedia from "./pages/admin/DiscoverMedia";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import { AuthProvider } from "./Provider/AuthProvider";
import { GameProvider } from "./Provider/GameProvider";


export default function App(){
  return(
    <AuthProvider>
      <GameProvider>
        <BrowserRouter>
          <Routes>
            <Route path = '/' element={<Home/>}/>
            <Route path = '/login' element={<Login/>}/>
            <Route path = '/register' element={<Register/>}/>
            <Route path='/play' element={<ModeSelector/>}/>
            <Route path= '/game' element={<Game/>}/>
            <Route path= '/daily' element={<DailyChallenge/>}/>
            <Route path = '/history' element={<History/>}/>
            <Route path = '/leaderboard' element={<Leaderboard/>}/>
            <Route path = '/privacy' element={<Privacy/>}/>
            <Route path = '/terms' element={<Terms/>}/>
            <Route path="/admin" element={<AdminLayout/>}>
              <Route index element={<Dashboard/>}/>
              <Route path="search" element={<SearchMedia/>}/>
              <Route path="discover" element={<DiscoverMedia/>}/>
              <Route path="hints" element={<PendingHints/>}/>
            </Route>
          </Routes>
        </BrowserRouter>
      </GameProvider>
    </AuthProvider>
  )
}