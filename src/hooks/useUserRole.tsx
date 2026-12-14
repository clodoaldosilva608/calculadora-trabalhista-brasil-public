import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

type AppRole = 'admin' | 'lawyer' | 'user';

interface UserRole {
  role: AppRole;
  oab_number: string | null;
  oab_state: string | null;
  verified: boolean;
}

export function useUserRole() {
  const { user } = useAuth();
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setUserRole(null);
      setLoading(false);
      return;
    }

    const fetchRole = async () => {
      try {
        const { data, error } = await supabase
          .from('user_roles')
          .select('role, oab_number, oab_state, verified')
          .eq('user_id', user.id)
          .single();

        if (error) {
          console.error('Error fetching user role:', error);
          setUserRole({ role: 'user', oab_number: null, oab_state: null, verified: false });
        } else {
          setUserRole(data as UserRole);
        }
      } catch (err) {
        console.error('Error:', err);
        setUserRole({ role: 'user', oab_number: null, oab_state: null, verified: false });
      } finally {
        setLoading(false);
      }
    };

    fetchRole();
  }, [user]);

  const updateToLawyer = async (oabNumber: string, oabState: string) => {
    if (!user) return { error: new Error('User not authenticated') };

    const { error } = await supabase
      .from('user_roles')
      .update({ 
        role: 'lawyer' as AppRole, 
        oab_number: oabNumber, 
        oab_state: oabState.toUpperCase() 
      })
      .eq('user_id', user.id);

    if (!error) {
      setUserRole({
        role: 'lawyer',
        oab_number: oabNumber,
        oab_state: oabState.toUpperCase(),
        verified: false
      });
    }

    return { error };
  };

  const isLawyer = userRole?.role === 'lawyer';
  const isAdmin = userRole?.role === 'admin';

  return { userRole, loading, updateToLawyer, isLawyer, isAdmin };
}
