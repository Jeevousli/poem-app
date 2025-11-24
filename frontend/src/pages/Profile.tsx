import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { profilesAPI, poemsAPI } from '../services/api';
import { ProfileHeader } from '../components/ProfileHeader';
import { PoemCard } from '../components/PoemCard';
import { LoadingSkeleton } from '../components/Loading';
import { Error } from '../components/Error';
import { BackButton } from '../components/BackButton';
import { Icon } from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/error';
import type { ProfileWithStats, PoemWithAuthor } from '../types';

export const Profile = () => {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileWithStats | null>(null);
  const [poems, setPoems] = useState<PoemWithAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    if (username) {
      loadProfile();
    }
  }, [username]);

  useEffect(() => {
    // Load poems after profile is loaded
    if (profile?.id) {
      loadPoems();
    }
  }, [profile?.id, user?.id]);

  const loadProfile = async () => {
    if (!username) return;
    
    setLoading(true);
    setError(null);
    try {
      const response = await profilesAPI.getByUsername(username);
      setProfile(response.profile);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const loadPoems = async () => {
    if (!profile?.id) return;
    
    try {
      const isOwnProfile = user?.id === profile.id;
      const response = await poemsAPI.getAll({
        limit: 100,
        author_id: profile.id, // Always filter by profile ID
        // Only show published poems if viewing someone else's profile
        is_published: isOwnProfile ? undefined : true,
      });
      setPoems(response.poems);
    } catch (err) {
      console.error('Failed to load poems:', err);
    }
  };

  const handleDeletePoem = async (poemId: string) => {
    if (!confirm('Are you sure you want to delete this poem?')) return;
    
    try {
      await poemsAPI.delete(poemId);
      setPoems(poems.filter((p) => p.id !== poemId));
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  const handleUpdateProfile = async (data: {
    username?: string;
    full_name?: string | null;
    avatar_url?: string | null;
    bio?: string | null;
  }) => {
    try {
      const response = await profilesAPI.update(data);
      setProfile({ ...profile!, ...response.profile });
      setShowEditModal(false);
    } catch (err) {
      alert(getErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <LoadingSkeleton />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <Error message={error || 'Profile not found'} onRetry={loadProfile} />
      </div>
    );
  }

  const isOwnProfile = user?.id === profile.id;

  const handleAvatarUpdate = (avatarUrl: string) => {
    setProfile({ ...profile, avatar_url: avatarUrl });
  };

  return (
    <div className="pt-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto pb-12">
      {/* Back Button */}
      <div className="mb-6">
        <BackButton />
      </div>

      {/* Profile Header */}
      <div className="mb-8">
        <ProfileHeader
          profile={profile}
          onUpdate={() => setShowEditModal(true)}
          showFollowButton={!isOwnProfile}
          onAvatarUpdate={handleAvatarUpdate}
        />
      </div>

      {/* Poems Grid */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-black mb-6">
          {isOwnProfile ? 'My Poems' : 'Poems'}
        </h2>
        
        {poems.length === 0 ? (
          <div className="text-center py-12">
            <Icon name="libraryBooks" className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No poems yet</h3>
            {isOwnProfile && (
              <Link to="/upload" className="btn-primary mt-4 inline-flex items-center space-x-2">
                <Icon name="add" className="w-4 h-4" />
                <span>Create Your First Poem</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {poems.map((poem) => (
              <div key={poem.id} className="relative group">
                <PoemCard poem={poem} />
                {isOwnProfile && (
                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex space-x-2">
                    <button
                      onClick={() => navigate(`/poem/${poem.id}/edit`)}
                      className="bg-white p-2 rounded-full shadow-md hover:bg-gray-50 transition-colors"
                      title="Edit"
                    >
                      <Icon name="edit" className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeletePoem(poem.id)}
                      className="bg-white p-2 rounded-full shadow-md hover:bg-red-50 transition-colors text-red-600"
                      title="Delete"
                    >
                      <Icon name="delete" className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && isOwnProfile && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold text-black mb-6">Edit Profile</h2>
            <EditProfileForm
              profile={profile}
              onSubmit={handleUpdateProfile}
              onCancel={() => setShowEditModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

// Edit Profile Form Component
interface EditProfileFormProps {
  profile: ProfileWithStats;
  onSubmit: (data: {
    username?: string;
    full_name?: string | null;
    avatar_url?: string | null;
    bio?: string | null;
  }) => Promise<void>;
  onCancel: () => void;
}

const EditProfileForm = ({ profile, onSubmit, onCancel }: EditProfileFormProps) => {
  const [username, setUsername] = useState(profile.username);
  const [fullName, setFullName] = useState(profile.full_name || '');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url || '');
  const [bio, setBio] = useState(profile.bio || '');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await onSubmit({
        username,
        full_name: fullName || null,
        avatar_url: avatarUrl || null,
        bio: bio || null,
      });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
          Username
        </label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="input-field"
          required
          disabled={isLoading}
        />
      </div>

      <div>
        <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-2">
          Full Name
        </label>
        <input
          id="fullName"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="input-field"
          disabled={isLoading}
        />
      </div>

      <div>
        <label htmlFor="avatarUrl" className="block text-sm font-medium text-gray-700 mb-2">
          Avatar URL
        </label>
        <input
          id="avatarUrl"
          type="url"
          value={avatarUrl}
          onChange={(e) => setAvatarUrl(e.target.value)}
          className="input-field"
          disabled={isLoading}
        />
      </div>

      <div>
        <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
          Bio
        </label>
        <textarea
          id="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          className="input-field resize-none"
          rows={4}
          maxLength={500}
          disabled={isLoading}
        />
        <p className="text-xs text-gray-500 mt-1">{bio.length}/500</p>
      </div>

      <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
        <button type="button" onClick={onCancel} className="btn-secondary" disabled={isLoading}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isLoading}>
          {isLoading ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
};

