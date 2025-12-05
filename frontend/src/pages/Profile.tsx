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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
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

  if (loading) return <div><Loading /></div>;
  if (error || !profile) return <div className="px-4"><Error message={error || 'Profile not found'} onRetry={loadProfile} /></div>;

  const isOwnProfile = user?.id === profile.id;

  const filteredPoems = poems.filter(poem => {
    if (activeTab === 'published') return poem.is_published;
    if (activeTab === 'drafts') return !poem.is_published;
    return true;
  });

  return (
    <div className="pt-24 pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
      <div className="absolute top-8 left-4 md:left-8">
        <BackButton />
      </div>

      {/* Profile Header Block */}
      <div className="mb-12">
        <div className="mx-auto max-w-2xl text-center space-y-4">
          <div className="relative inline-block group">
            <Avatar className="w-32 h-32 md:w-40 md:h-40 border-4 border-white shadow-2xl mx-auto">
              <AvatarImage src={profile.avatar_url || undefined} className="object-cover" />
              <AvatarFallback className="text-4xl bg-gray-100 text-gray-400">
                {profile.username.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {isOwnProfile && (
              <Button
                size="icon"
                variant="secondary"
                className="absolute bottom-2 right-2 rounded-full shadow-lg h-10 w-10 bg-white hover:bg-gray-50 border border-gray-100"
                onClick={() => setShowEditModal(true)}
              >
                <Icon name="edit" className="w-4 h-4 text-black" />
              </Button>
            )}
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-black">{profile.full_name || profile.username}</h1>
            <p className="text-lg text-muted-foreground font-serif">@{profile.username}</p>
          </div>

          {profile.bio && (
            <p className="text-gray-600 font-serif leading-relaxed max-w-lg mx-auto">
              {profile.bio}
            </p>
          )}

          {/* Stats */}
          <div className="flex justify-center items-center gap-8 py-4">
            <div className="text-center">
              <div className="text-2xl font-bold font-serif">{profile.poems_count}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">Poems</div>
            </div>
            <div className="w-px h-8 bg-black/10"></div>
            <div className="text-center">
              <div className="text-2xl font-bold font-serif">{profile.followers_count || 0}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">Followers</div>
            </div>
            <div className="w-px h-8 bg-black/10"></div>
            <div className="text-center">
              <div className="text-2xl font-bold font-serif">{profile.following_count || 0}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-wider">Following</div>
            </div>
          </div>

          {!isOwnProfile && user && (
            <Button
              className={`rounded-full px-8 transition-all ${isFollowing ? 'bg-gray-100 text-black hover:bg-gray-200 border border-gray-200' : 'bg-black text-white hover:bg-black/90'}`}
              onClick={handleFollow}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </Button>
          )}
        </div>
      </div>

      <Separator className="mb-10 opacity-50" />

      {/* Poems Section */}
      <div className="space-y-8 animate-fade-in-up">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 p-1 bg-gray-100/50 rounded-full w-fit">
            <Button
              variant={activeTab === 'all' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setActiveTab('all')}
              className={`rounded-full px-6 ${activeTab === 'all' ? 'shadow-md' : 'text-gray-500'}`}
            >
              All
            </Button>
            {isOwnProfile && (
              <>
                <Button
                  variant={activeTab === 'published' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setActiveTab('published')}
                  className={`rounded-full px-6 ${activeTab === 'published' ? 'shadow-md' : 'text-gray-500'}`}
                >
                  Published
                </Button>
                <Button
                  variant={activeTab === 'drafts' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setActiveTab('drafts')}
                  className={`rounded-full px-6 ${activeTab === 'drafts' ? 'shadow-md' : 'text-gray-500'}`}
                >
                  Drafts
                </Button>
              </>
            )}
          </div>

          {isOwnProfile && (
            <Button asChild className="rounded-full gap-2">
              <Link to="/upload">
                <Icon name="add" className="w-4 h-4" />
                <span>New Poem</span>
              </Link>
            </Button>
          )}
        </div>

        {filteredPoems.length === 0 ? (
          <div className="text-center py-20 bg-gray-50/50 rounded-3xl border border-dashed border-gray-200">
            <Icon name="libraryBooks" className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-serif font-semibold text-gray-900 mb-2">No poems found</h3>
            <p className="text-gray-500 font-serif">
              {activeTab === 'drafts' ? "You don't have any drafts." : "Share your first masterpiece with the world."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPoems.map((poem) => (
              <div key={poem.id} className="relative group">
                <PoemCard poem={poem} />

                {/* Overlay Actions for Owner */}
                {isOwnProfile && (
                  <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <Button
                      size="icon"
                      variant="secondary"
                      className="h-8 w-8 rounded-full bg-white/90 backdrop-blur shadow-sm hover:bg-white"
                      asChild
                    >
                      <Link to={`/poem/${poem.id}/edit`}>
                        <Icon name="edit" className="w-3.5 h-3.5 text-black" />
                      </Link>
                    </Button>
                    <Button
                      size="icon"
                      variant="destructive"
                      className="h-8 w-8 rounded-full shadow-sm"
                      onClick={(e) => {
                        e.preventDefault();
                        handleDeletePoem(poem.id);
                      }}
                    >
                      <Icon name="delete" className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                )}

                {!poem.is_published && isOwnProfile && (
                  <div className="absolute top-3 left-3">
                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200 border-yellow-200 shadow-sm">Draft</Badge>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && isOwnProfile && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <Card className="w-full max-w-lg glass-card border-none shadow-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle className="text-2xl font-serif">Edit Profile</CardTitle>
              <CardDescription>Update your personal information</CardDescription>
            </CardHeader>
            <CardContent>
              <EditProfileForm
                profile={profile}
                onSubmit={handleUpdateProfile}
                onCancel={() => setShowEditModal(false)}
              />
            </CardContent>
          </Card>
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

      <div className="space-y-2">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="fullName">Full Name</Label>
        <Input
          id="fullName"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="avatarUrl">Avatar URL</Label>
        <Input
          id="avatarUrl"
          value={avatarUrl}
          onChange={(e) => setAvatarUrl(e.target.value)}
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Bio</Label>
        <Textarea
          id="bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={4}
          className="resize-none"
          disabled={isLoading}
        />
        <p className="text-xs text-muted-foreground text-right">{bio.length}/500</p>
      </div>

      <div className="flex items-center justify-end space-x-3 pt-4">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </form>
  );
};

