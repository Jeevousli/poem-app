import { useAuth } from '../context/AuthContext';
import { followsAPI } from '../services/api';
import { useState } from 'react';
import { Icon } from './Icon';
import { ImageUpload } from './ImageUpload';
import { uploadAPI } from '../services/upload';
import type { ProfileWithStats } from '../types';

interface ProfileHeaderProps {
  profile: ProfileWithStats;
  onUpdate?: () => void;
  showFollowButton?: boolean;
  onAvatarUpdate?: (avatarUrl: string) => void;
}

export const ProfileHeader = ({ profile, onUpdate, showFollowButton = true, onAvatarUpdate }: ProfileHeaderProps) => {
  const { user, updateProfile } = useAuth();
  const [isFollowing, setIsFollowing] = useState(profile.is_following ?? false);
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState({
    followers: profile.followers_count || 0,
    following: profile.following_count || 0,
    poems: profile.poems_count || 0,
  });

  const isOwnProfile = user?.id === profile.id;

  const handleFollow = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      const response = await followsAPI.follow(profile.id);
      setIsFollowing(response.following);
      setStats((prev) => ({
        ...prev,
        followers: response.following ? prev.followers + 1 : prev.followers - 1,
      }));
    } catch (error) {
      console.error('Follow error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAvatarUpload = async (file: File) => {
    const response = await uploadAPI.uploadAvatar(file);
    if (onAvatarUpdate) {
      onAvatarUpdate(response.avatar_url);
    }
    if (updateProfile && response.profile) {
      updateProfile(response.profile);
    }
  };

  return (
    <div className="card p-8">
      <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
        {/* Avatar */}
        <div className="flex-shrink-0">
          {isOwnProfile ? (
            <ImageUpload
              currentImage={profile.avatar_url}
              onUpload={handleAvatarUpload}
              label=""
              aspectRatio="1/1"
              disabled={isLoading}
            />
          ) : profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.username}
              className="w-24 h-24 rounded-full object-cover border-4 border-gray-100"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center border-4 border-gray-100">
              <Icon name="person" className="w-12 h-12 text-gray-400" />
            </div>
          )}
        </div>

        {/* Profile Info */}
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl font-bold text-black mb-2">
            {profile.full_name || profile.username}
          </h1>
          <p className="text-gray-500 mb-4">@{profile.username}</p>
          
          {profile.bio && (
            <p className="text-gray-700 leading-relaxed max-w-2xl">
              {profile.bio}
            </p>
          )}

          {/* Stats */}
          <div className="flex items-center justify-center md:justify-start space-x-6 mt-6 pt-6 border-t border-gray-200">
            <div className="text-center">
              <p className="text-2xl font-bold text-black">{stats.poems}</p>
              <p className="text-sm text-gray-500">Poems</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-black">{stats.followers}</p>
              <p className="text-sm text-gray-500">Followers</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-black">{stats.following}</p>
              <p className="text-sm text-gray-500">Following</p>
            </div>
          </div>
        </div>

        {/* Follow/Edit Button */}
        {!isOwnProfile && showFollowButton && (
          <div className="flex-shrink-0">
            <button
              onClick={handleFollow}
              disabled={isLoading}
              className={`flex items-center space-x-2 px-6 py-3 rounded-full font-medium transition-colors ${
                isFollowing
                  ? 'bg-gray-200 text-black hover:bg-gray-300'
                  : 'btn-primary'
              }`}
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Loading...</span>
                </>
              ) : (
                <>
                  <Icon name={isFollowing ? 'check' : 'add'} className="w-4 h-4" />
                  <span>{isFollowing ? 'Following' : 'Follow'}</span>
                </>
              )}
            </button>
          </div>
        )}

        {isOwnProfile && onUpdate && (
          <div className="flex-shrink-0">
            <button
              onClick={onUpdate}
              className="btn-secondary flex items-center space-x-2"
            >
              <Icon name="edit" className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
