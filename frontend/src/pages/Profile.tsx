import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { profilesAPI, poemsAPI, followsAPI } from '../services/api';
import { PoemCard } from '../components/PoemCard';
import { Loading } from '../components/Loading';
import { Error } from '../components/Error';
import { BackButton } from '../components/BackButton';
import { Icon } from '../components/Icon';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/error';
import type { ProfileWithStats, PoemWithAuthor } from '../types';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Separator } from '../components/ui/separator';

export const Profile = () => {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuth();
  const [profile, setProfile] = useState<ProfileWithStats | null>(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [poems, setPoems] = useState<PoemWithAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'published' | 'drafts'>('all');

  useEffect(() => {
    if (username) {
      loadProfile();
    }
  }, [username]);

  useEffect(() => {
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

      // Check follow status if logged in and not own profile
      if (user && response.profile.id !== user.id) {
        const followStatus = await followsAPI.checkStatus(response.profile.id);
        setIsFollowing(followStatus.isFollowing);
      }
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
        author_id: profile.id,
        is_published: isOwnProfile ? undefined : true,
      });
      setPoems(response.poems);
    } catch (err) {
      console.error('Failed to load poems:', err);
    }
  };

  const handleFollow = async () => {
    if (!profile || !user) return;

    // Optimistic update
    const previousState = isFollowing;
    const previousFollowers = profile.followers_count || 0;

    setIsFollowing(!isFollowing);
    setProfile({
      ...profile,
      followers_count: isFollowing ? previousFollowers - 1 : previousFollowers + 1
    });

    try {
      if (isFollowing) {
        await followsAPI.unfollow(profile.id);
      } else {
        await followsAPI.follow(profile.id);
      }
    } catch (err) {
      // Revert on error
      setIsFollowing(previousState);
      setProfile({
        ...profile,
        followers_count: previousFollowers
      });
      console.error('Follow action failed', err);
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

  if (loading) return <div className="pt-24"><Loading /></div>;
  if (error || !profile) return <div className="pt-24 px-4 max-w-3xl mx-auto"><Error message={error || 'Profile not found'} onRetry={loadProfile} /></div>;

  const isOwnProfile = user?.id === profile.id;

  const filteredPoems = poems.filter(poem => {
    if (activeTab === 'published') return poem.is_published;
    if (activeTab === 'drafts') return !poem.is_published;
    return true;
  });

  return (
    <div className="pt-20 pb-12 container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
      
      <div className="mb-6">
        <BackButton />
      </div>

      {/* Profile Header Block */}
      <div className="glass-panel rounded-3xl p-8 md:p-12 mb-12 animate-fade-in-up shadow-lg relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-black/5 to-transparent pointer-events-none" />
        
        <div className="relative z-10 mx-auto max-w-3xl text-center space-y-6">
          <div className="relative inline-block group">
            <Avatar className="w-32 h-32 md:w-48 md:h-48 border-4 border-white shadow-2xl mx-auto ring-4 ring-black/5">
              <AvatarImage src={profile.avatar_url || undefined} className="object-cover" />
              <AvatarFallback className="text-5xl bg-gradient-to-br from-gray-100 to-gray-200 text-gray-500">
                {profile.username.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {isOwnProfile && (
              <Button
                size="icon"
                variant="secondary"
                className="absolute bottom-2 right-2 rounded-full shadow-xl h-12 w-12 bg-white hover:bg-gray-50 border border-gray-200 transition-transform hover:scale-110"
                onClick={() => setShowEditModal(true)}
              >
                <Icon name="edit" className="w-5 h-5 text-black" />
              </Button>
            )}
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl md:text-5xl font-serif font-bold text-black tracking-tight">{profile.full_name || profile.username}</h1>
            <p className="text-lg text-muted-foreground font-serif tracking-wide">@{profile.username}</p>
          </div>

          {profile.bio && (
            <p className="text-gray-700 font-serif leading-relaxed text-lg max-w-lg mx-auto italic opacity-90">
              "{profile.bio}"
            </p>
          )}

          {/* Stats */}
          <div className="flex justify-center items-center gap-8 md:gap-16 py-6">
            <div className="text-center">
              <div className="text-3xl font-bold font-serif text-black">{profile.poems_count}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest font-medium mt-1">Poems</div>
            </div>
            <div className="w-px h-12 bg-black/10"></div>
            <div className="text-center">
              <div className="text-3xl font-bold font-serif text-black">{profile.followers_count || 0}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest font-medium mt-1">Followers</div>
            </div>
            <div className="w-px h-12 bg-black/10"></div>
            <div className="text-center">
              <div className="text-3xl font-bold font-serif text-black">{profile.following_count || 0}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest font-medium mt-1">Following</div>
            </div>
          </div>

          {!isOwnProfile && user && (
            <Button
              className={`rounded-full px-10 py-6 text-lg font-medium transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-1 ${isFollowing ? 'bg-white text-black hover:bg-gray-50 border border-gray-200' : 'bg-black text-white hover:bg-black/90'}`}
              onClick={handleFollow}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </Button>
          )}
        </div>
      </div>

      {/* Poems Section */}
      <div className="space-y-8 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
        <div className="flex flex-col sm:flex-row md:items-center justify-between gap-6 border-b border-black/5 pb-6">
          <div className="flex items-center gap-1 p-1.5 bg-white/60 backdrop-blur-sm rounded-full w-fit shadow-sm border border-white/40">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setActiveTab('all')}
              className={`rounded-full px-6 h-9 font-serif transition-all ${activeTab === 'all' ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:text-black'}`}
            >
              All
            </Button>
            {isOwnProfile && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveTab('published')}
                  className={`rounded-full px-6 h-9 font-serif transition-all ${activeTab === 'published' ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:text-black'}`}
                >
                  Published
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveTab('drafts')}
                  className={`rounded-full px-6 h-9 font-serif transition-all ${activeTab === 'drafts' ? 'bg-black text-white shadow-md' : 'text-gray-500 hover:text-black'}`}
                >
                  Drafts
                </Button>
              </>
            )}
          </div>

          {isOwnProfile && (
            <Button asChild className="rounded-full gap-2 px-6 h-11 bg-black text-white hover:bg-black/90 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all">
              <Link to="/upload">
                <Icon name="add" className="w-5 h-5" />
                <span className="font-serif">New Poem</span>
              </Link>
            </Button>
          )}
        </div>

        {filteredPoems.length === 0 ? (
          <div className="text-center py-32 glass-panel rounded-3xl border-dashed border-2 border-black/5">
            <div className="w-20 h-20 bg-black/5 rounded-full flex items-center justify-center mx-auto mb-6">
               <Icon name="libraryBooks" className="w-10 h-10 text-black/20" />
            </div>
            <h3 className="text-2xl font-serif font-semibold text-black mb-2">No poems found</h3>
            <p className="text-gray-500 font-serif max-w-md mx-auto">
              {activeTab === 'drafts' ? "You don't have any drafts yet." : "Share your first masterpiece with the world."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {filteredPoems.map((poem) => (
              <div key={poem.id} className="relative group h-full">
                <PoemCard poem={poem} />

                {/* Overlay Actions for Owner */}
                {isOwnProfile && (
                  <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10">
                    <Button
                      size="icon"
                      variant="secondary"
                      className="h-9 w-9 rounded-full bg-white/90 backdrop-blur shadow-sm hover:bg-white"
                      asChild
                    >
                      <Link to={`/poem/${poem.id}/edit`}>
                        <Icon name="edit" className="w-4 h-4 text-black" />
                      </Link>
                    </Button>
                    <Button
                      size="icon"
                      variant="destructive"
                      className="h-9 w-9 rounded-full shadow-sm"
                      onClick={(e) => {
                        e.preventDefault();
                        handleDeletePoem(poem.id);
                      }}
                    >
                      <Icon name="delete" className="w-4 h-4" />
                    </Button>
                  </div>
                )}

                {!poem.is_published && isOwnProfile && (
                  <div className="absolute top-3 left-3 z-10">
                    <Badge variant="secondary" className="bg-yellow-100/90 backdrop-blur text-yellow-800 hover:bg-yellow-200 border-yellow-200 shadow-sm">Draft</Badge>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && isOwnProfile && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-[100] p-4 animate-in fade-in duration-300">
          <div className="w-full max-w-lg glass-panel shadow-2xl max-h-[90vh] overflow-y-auto rounded-[32px] p-8 animate-scale-in">
            <div className="mb-6 text-center">
              <h2 className="text-3xl font-serif font-bold text-black">Edit Profile</h2>
              <p className="text-gray-500 font-serif mt-1">Update your public persona</p>
            </div>
            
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
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <Icon name="info" className="w-4 h-4" />
          {error}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="username" className="text-xs uppercase tracking-wider text-gray-500 font-semibold">Username</Label>
        <Input
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={isLoading}
          className="glass-input rounded-xl"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="fullName" className="text-xs uppercase tracking-wider text-gray-500 font-semibold">Full Name</Label>
        <Input
          id="fullName"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          disabled={isLoading}
          className="glass-input rounded-xl"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="avatarUrl" className="text-xs uppercase tracking-wider text-gray-500 font-semibold">Avatar URL</Label>
        <Input
          id="avatarUrl"
          value={avatarUrl}
          onChange={(e) => setAvatarUrl(e.target.value)}
          disabled={isLoading}
          className="glass-input rounded-xl"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio" className="text-xs uppercase tracking-wider text-gray-500 font-semibold">Bio</Label>
        <Textarea
          id="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={4}
          className="resize-none glass-input rounded-xl"
          disabled={isLoading}
        />
        <p className="text-xs text-muted-foreground text-right">{bio.length}/500</p>
      </div>

      <div className="flex items-center justify-end space-x-3 pt-6">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={isLoading} className="rounded-full px-6">
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading} className="rounded-full px-8 bg-black text-white hover:bg-black/90 shadow-lg">
          {isLoading ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </form>
  );
};

