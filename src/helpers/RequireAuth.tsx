import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';

export const RequireAuth = ({children}: {children: ReactNode}) => {
	const jwt = useAppSelector(s => s.user.jwt);
	if (!jwt) {
		return <Navigate to='/auth/login' replace/>;
	}
	return children;
};