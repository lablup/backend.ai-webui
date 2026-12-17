import { useViewerQuery } from '../__generated__/useViewerQuery.graphql';
import { graphql, useLazyLoadQuery } from 'react-relay';

const useViewer = () => {
  const { myUser } = useLazyLoadQuery<useViewerQuery>(
    graphql`
      query useViewerQuery {
        myUser {
          id
          role
        }
      }
    `,
    {},
    {
      fetchPolicy: 'store-or-network',
    },
  );

  return {
    userRole: myUser.role,
  };
};

export default useViewer;
