import { Compass } from 'lucide-react';
import { Button, EmptyState } from '../components/ui';

export default function NotFound() {
  return (
    <section className="section">
      <div className="container">
        <EmptyState
          icon={<Compass />}
          title="Page not found"
          message="The page you are looking for has moved or no longer exists."
          action={
            <Button to="/" variant="dark">
              Back to home
            </Button>
          }
        />
      </div>
    </section>
  );
}
