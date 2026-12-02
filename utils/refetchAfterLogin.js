// utils/refetchAfterLogin.js
import { productsApi } from '@/features/api/productsApi';
import { customersApi } from '@/features/api/customersApi';
import { callApi } from '@/features/api/callApi';
import { usersApi } from '@/features/api/usersApi';

export const refetchAfterLogin = async (dispatch, role) => {
  if (role === 'admin') {
    await dispatch(
      usersApi.endpoints.getUsers.initiate(
        { search: '', page: 1, pageSize: 10 },
        { forceRefetch: true }
      )
    ).unwrap();
    return;
  }
  if (role === 'user') {
    await Promise.all([
      dispatch(productsApi.endpoints.getProducts.initiate(null, { forceRefetch: true })),
      dispatch(customersApi.endpoints.getCustomers.initiate({ page: 1 }, { forceRefetch: true })),
      dispatch(customersApi.endpoints.getCustomersLogin.initiate({ page: 1 }, { forceRefetch: true })),
      dispatch(callApi.endpoints.getCalls.initiate({ forceRefetch: true })),
      dispatch(callApi.endpoints.getContacts.initiate({ forceRefetch: true })),
    ]);
  }
};
