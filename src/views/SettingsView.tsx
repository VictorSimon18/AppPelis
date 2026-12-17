import { BackupCard } from '../components/BackupCard'
import { PageHeader } from '../components/PageHeader'
import { PeopleCard } from '../components/PeopleCard'
import { SyncCard } from '../components/SyncCard'

export function SettingsView({ loadError }: { loadError: string | null }) {
  return (
    <>
      <PageHeader title="Ajustes" />
      <div className="stack">
        {/* Con datos ilegibles solo tiene sentido rescatarlos. */}
        {!loadError && (
          <>
            <PeopleCard />
            <SyncCard />
          </>
        )}
        <BackupCard loadError={loadError} />
      </div>
    </>
  )
}
