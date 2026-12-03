import { AuthenticateWithRedirectCallback } from '@clerk/react';
import { Route, Routes } from 'react-router-dom';
import AuthCallbackPage from './pages/auth-callback/AuthCallbackPage.tsx'
import AlbumPage from './pages/albums/AlbumPage';
import LibraryPage from './pages/library/LibraryPage';
import HomePage from './pages/home/HomePage';
import MainLayout from './layout/MainLayout';
import SongPage from './pages/songs/SongPage';
import DiscoverPage from './pages/discover/DiscoverPage';
import SongCollectionPage from './components/skeleton/SongCollectionPage';
import SearchPage from './pages/search/SearchPage';
import AdminPage from './pages/admin/AdminPage.tsx';
import ChatPage from './pages/chat/ChatPage';

const App = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/admin" element={<AdminPage/>}/>
        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/featured" element={<SongCollectionPage collection="featured" />} />
        <Route path="/trending" element={<SongCollectionPage collection="trending" />} />
        <Route path="/made-for-you" element={<SongCollectionPage collection="made-for-you" />} />
        <Route path="/albums/:albumId" element={<AlbumPage />} />
        <Route path="/songs/:songId" element={<SongPage />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/chat" element={<ChatPage />} />
      </Route>
      <Route path="/sso-callback" element={<AuthenticateWithRedirectCallback signInForceRedirectUrl={"/auth-callback"} />} />
      <Route path="/auth-callback" element={<AuthCallbackPage />} />
    </Routes>
  )
}

export default App