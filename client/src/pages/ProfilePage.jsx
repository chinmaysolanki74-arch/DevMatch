/**
 * Profile Page
 * ==============
 * User profile editor for skills, roles, bio, and GitHub link.
 */

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/clerk-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { userService } from '@/services/user.service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Save, Loader2, X, Github } from 'lucide-react';
import { DEVELOPER_ROLES, COMMON_SKILLS } from '@/lib/constants';

export default function ProfilePage() {
  const { user: clerkUser } = useUser();
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [roles, setRoles] = useState([]);
  const [bio, setBio] = useState('');
  const [githubProfile, setGithubProfile] = useState('');

  // Fetch current profile
  const { data } = useQuery({
    queryKey: ['user', 'me'],
    queryFn: userService.getMe,
  });

  // Populate form when data loads
  useEffect(() => {
    if (data?.data) {
      setSkills(data.data.skills || []);
      setRoles(data.data.preferredRoles || []);
      setBio(data.data.bio || '');
      setGithubProfile(data.data.githubProfile || '');
    }
  }, [data]);

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: (updates) => userService.updateMe(updates),
    onSuccess: () => alert('Profile updated successfully!'),
  });

  const handleSave = () => {
    updateMutation.mutate({
      skills,
      preferredRoles: roles,
      bio,
      githubProfile,
      onboardingComplete: true,
    });
  };

  const addSkill = (skill) => {
    const trimmed = skill.trim().toLowerCase();
    if (trimmed && !skills.includes(trimmed) && skills.length < 20) {
      setSkills([...skills, trimmed]);
    }
    setSkillInput('');
  };

  const removeSkill = (skill) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const toggleRole = (role) => {
    setRoles((prev) =>
      prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]
    );
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold">Your Profile</h1>

      {/* User Info (from Clerk - read only) */}
      <Card>
        <CardContent className="p-6 flex items-center gap-4">
          <img
            src={clerkUser?.imageUrl}
            alt="Avatar"
            className="w-16 h-16 rounded-full"
          />
          <div>
            <p className="font-semibold text-lg">{clerkUser?.fullName}</p>
            <p className="text-sm text-muted-foreground">
              {clerkUser?.primaryEmailAddress?.emailAddress}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Skills */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Skills</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <Badge key={skill} variant="secondary" className="gap-1">
                {skill}
                <button onClick={() => removeSkill(skill)}>
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill(skillInput))}
              placeholder="Add a skill..."
              className="flex-1"
            />
            <Button variant="outline" onClick={() => addSkill(skillInput)}>
              Add
            </Button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {COMMON_SKILLS.slice(0, 12).map((skill) => (
              <button
                key={skill}
                onClick={() => addSkill(skill)}
                className="text-xs px-2 py-1 rounded border border-border hover:bg-accent transition-colors"
              >
                + {skill}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Preferred Roles */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Preferred Roles</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2">
            {DEVELOPER_ROLES.map(({ value, label }) => (
              <button
                key={value}
                onClick={() => toggleRole(value)}
                className={`px-3 py-2 rounded-lg border text-sm text-left transition-colors ${
                  roles.includes(value)
                    ? 'bg-primary/10 border-primary text-primary'
                    : 'border-border hover:bg-accent'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Bio & GitHub */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">About You</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-1.5 block">Bio</label>
            <Textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell others about yourself..."
              rows={3}
              maxLength={500}
            />
            <p className="text-xs text-muted-foreground mt-1">{bio.length}/500</p>
          </div>
          <div>
            <label className="text-sm font-medium mb-1.5 block flex items-center gap-2">
              <Github className="h-4 w-4" />
              GitHub Profile
            </label>
            <Input
              value={githubProfile}
              onChange={(e) => setGithubProfile(e.target.value)}
              placeholder="https://github.com/yourusername"
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <Button onClick={handleSave} className="w-full gap-2" disabled={updateMutation.isPending}>
        {updateMutation.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        Save Profile
      </Button>
    </div>
  );
}
