import BusinessDetail from '@/ebikeWeb/sharedComponents/business-directory/BusinessDetail';
import type { Business } from '@/ebikeWeb/sharedComponents/business-directory/utils';

export default function MechanicsDetails({ initialBusiness }: { initialBusiness?: Business }) {
  return <BusinessDetail kind="mechanic" initialBusiness={initialBusiness} />;
}
