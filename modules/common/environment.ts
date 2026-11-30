import { InjectionToken } from '@angular/core';

/**
 * The token to inject the app configurations in the module.
 */
export const IDEAEnvironment = new InjectionToken<IDEAEnvironmentConfiguration | any>('IDEA environment configuration');

/**
 * The environment variables used by IDEA Ionic Extra's modules.
 */
export interface IDEAEnvironmentConfiguration {
  idea: {
    project: string;
    ionicExtraModules: string[];
    app?: {
      version: string;
      bundle: string;
      appleStoreURL?: string;
      googleStoreURL?: string;
      maxFileUploadSizeMB?: number;
      statusFileURL?: string;
    };
    api?: {
      url: string;
      stage?: string;
    };
    ideaApi?: {
      url: string;
      stage?: string;
    };
    socket?: {
      url: string;
      stage?: string;
    };
    auth?: {
      title?: string;
      website?: string;
      hasIntroPage?: boolean;
      registrationIsPossible: boolean;
      singleSimultaneousSession: boolean;
      forceLoginWithMFA: boolean;
      // the logo of the pages of `IDEAAuthRoutes`; the dark one with the system's dark mode
      logo?: { light: string; dark?: string };
      // the API path of the app's public action that lets the password reset of `IDEAAuthRoutes` reach the accounts
      // never activated (see the auth module's README); without it, they get no code
      preparePasswordResetPath?: string[];
      // note: the passwordPolicy should be set matching the configuration of the Cognito User Pool
      passwordPolicy?: {
        minLength: number;
        requireLowercase: boolean;
        requireDigits: boolean;
        requireSymbols: boolean;
        requireUppercase: boolean;
        advancedPasswordCheck?: boolean;
      };
    };
  };
  aws?: {
    cognito?: {
      userPoolId: string;
      userPoolClientId: string;
      domain?: string;
      externalProviders?: { type: 'okta'; name: string; emailDomains: string[] }[];
    };
  };
  google?: {
    apiClientId: string;
    apiScope: string;
  };
  microsoft?: {
    apiClientId: string;
    apiScope: string;
  };
  auth0?: {
    domain: string;
    clientId: string;
    callbackUri: string;
    storeRefreshToken: boolean;
  };
}
