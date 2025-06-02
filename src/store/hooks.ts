import type { TypedUseSelectorHook } from 'react-redux';
import { useSelector } from 'react-redux';
import type { RootStore } from './store';

export const useAppSelector: TypedUseSelectorHook<RootStore> = useSelector;
