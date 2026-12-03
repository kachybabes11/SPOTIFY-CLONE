import { useSignIn } from '@clerk/react/legacy';
import { Button } from './ui/button';

const SignInOAuthButtons = () => {
    const {signIn, isLoaded} = useSignIn();

    if (!isLoaded || !signIn) {
        return null;
    }

    const signInWithGoogle = () => {
        signIn.authenticateWithRedirect({
            strategy: 'oauth_google',
            redirectUrl: '/sso-callback',
            redirectUrlComplete: '/auth-callback',
        });
    }

  return <Button onClick={signInWithGoogle} variant="secondary" className="h-11 w-full border-zinc-200 text-black">
        Continue with Google
  </Button>
  
};

export default SignInOAuthButtons