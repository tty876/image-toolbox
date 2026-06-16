 import { useReducer } from 'react';
 
 const initialState = { status: 'idle', file: null, image: null, preview: null, originalSize: 0, processedSize: 0 };
 
 function reducer(state, action) {
   switch (action.type) {
     case 'LOAD_IMAGE':
       return { ...initialState, status: 'loaded', file: action.file, image: action.image, preview: action.preview, originalSize: action.file.size };
     case 'PROCESSING':
       return { ...state, status: 'processing' };
     case 'DONE':
       return { ...state, status: 'done', preview: action.preview, processedSize: action.size };
     case 'ERROR':
       return { ...state, status: 'error' };
     case 'RESET':
       return initialState;
     default:
       return state;
   }
 }
 
 export function useImageReducer() {
   return useReducer(reducer, initialState);
 }
