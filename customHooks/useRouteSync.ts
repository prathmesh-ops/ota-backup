import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { addLocalStorageListener } from '@/utils/localStorage';
import { ACCOUNT_TYPE } from '@/constants/utils/apiUtils';

/**
 * Hook to synchronize routes across tabs based on localStorage changes
 * This ensures that when critical data like account_type changes in another tab,
 * the current tab's routing is updated accordingly
 */
export function useRouteSync() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Function to handle account type changes
    const handleAccountTypeChange = (newAccountType: string) => {
      // Get current path
      const currentPath = router.pathname;

      // Define creator-only and watcher-only paths
      const creatorOnlyPaths = [
        '/video-creator-dashboard',
        '/channel',
        '/update-profile',
        '/profile',
      ];

      const watcherOnlyPaths = [
        '/my_library',
      ];

      // Redirect based on account type and current path
      if (newAccountType === ACCOUNT_TYPE.WATCHER) {
        // If we're on a creator-only path and account type changed to watcher
        if (creatorOnlyPaths.some(path => currentPath.startsWith(path))) {
          
          router.push('/');
        }
      } else if (newAccountType === ACCOUNT_TYPE.CREATOR) {
        // If we're on a watcher-only path and account type changed to creator
        if (watcherOnlyPaths.some(path => currentPath.startsWith(path))) {
          
          router.push('/video-creator-dashboard');
        }
      } else if (newAccountType === ACCOUNT_TYPE.ADMIN) {
        // If account type is admin and not on an admin path
        if (!currentPath.startsWith('/admin')) {
          
          router.push('/admin/accounts');
        }
      }

      // Force a re-render by dispatching a custom event
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('account-type-changed'));
      }
    };

    // Function to handle user info changes
    const handleUserInfoChange = (newUserInfo: any) => {
      if (!newUserInfo) {
        // User logged out in another tab
        
        router.push('/');
      }
    };

    // Add listeners for localStorage changes
    const removeAccountTypeListener = addLocalStorageListener('account_type', (newValue) => {
      if (newValue !== null) {
        handleAccountTypeChange(newValue);
      }
    });

    const removeUserInfoListener = addLocalStorageListener('userInfo', (newValue) => {
      handleUserInfoChange(newValue);
    });

    // Clean up listeners when component unmounts
    return () => {
      removeAccountTypeListener();
      removeUserInfoListener();
    };
  }, [router]);
}

/**
 * Hook to detect when a user logs out in another tab
 * and automatically log out the current tab
 */
export function useLogoutSync(logoutFunction: () => Promise<void>) {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStorageChange = async (e: StorageEvent) => {
      // If userInfo was cleared in another tab
      if (e.key === 'userInfo' && e.newValue === null) {
        
        await logoutFunction();
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [logoutFunction]);
}
