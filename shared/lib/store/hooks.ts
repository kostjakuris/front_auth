import { useDispatch, useSelector } from 'react-redux'

// Documented exception to "app → modules → shared": RootState is assembled from module reducers in app,
// so shared imports it type-only. `import type` is erased at build time — no runtime dependency on app.
import type { AppDispatch, RootState } from '@/app/_store/store'

export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
