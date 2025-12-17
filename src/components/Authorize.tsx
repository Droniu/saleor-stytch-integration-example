import { IdentityProvider, useStytchUser } from '@stytch/react';
import { useEffect, type ReactElement } from 'react';

const Authorize = (): ReactElement => {
  const { user, fromCache } = useStytchUser();

  useEffect(() => {
    // Wait for the SDK to finish hydrating from cookies/local state before deciding
    // whether the user is actually signed out.
    if (!fromCache && !user) {
      window.location.href = '/';
    }
  }, [user, fromCache]);

  return <IdentityProvider />;
};

export default Authorize;
