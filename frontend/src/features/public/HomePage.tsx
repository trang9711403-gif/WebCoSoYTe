import { Link } from 'react-router-dom';

import { useQuery } from '@tanstack/react-query';

import {

  Button,

  LoadingSpinner,

  MaterialIcon,

  AnimatedSection,

  KpiCard,

} from '@/shared/components';

import { fetchPublicStats, fetchPublicFacilities } from '@/shared/api/endpoints';



export function HomePage() {

  const { data: stats, isLoading: statsLoading } = useQuery({

    queryKey: ['public-stats'],

    queryFn: fetchPublicStats,

  });



  const { data: recent, isLoading: recentLoading } = useQuery({

    queryKey: ['public-recent'],

    queryFn: () => fetchPublicFacilities({ limit: 6, page: 1 }),

  });



  return (

    <div className="overflow-x-hidden">

      <section className="relative overflow-hidden">

        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1600&q=80')] bg-cover bg-center" />

        <div className="absolute inset-0 bg-primary/70 mix-blend-multiply" />

        <div className="relative mx-auto max-w-container-max px-4 py-14 sm:px-gutter sm:py-20 md:py-28">

          <AnimatedSection className="mx-auto max-w-3xl text-center text-white">

            <div className="mb-4 inline-flex max-w-[calc(100%-1rem)] items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs backdrop-blur sm:max-w-none sm:px-4 sm:text-sm">

              <span className="relative flex h-2 w-2 shrink-0">

                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />

                <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />

              </span>

              <span className="text-left sm:text-center">47+ cơ sở y tế trên bản đồ Vĩnh Long</span>

            </div>

            <h1 className="text-balance text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl lg:text-5xl">

              Tìm cơ sở y tế gần bạn tại Vĩnh Long

            </h1>

            <p className="mt-4 text-base text-white/90 sm:text-lg">

              Tra cứu bệnh viện, trung tâm y tế trên bản đồ OpenStreetMap

            </p>

            <form

              onSubmit={(e) => e.preventDefault()}

              className="mx-auto mt-6 flex w-full max-w-2xl flex-col gap-3 rounded-xl bg-white/95 p-3 shadow-xl backdrop-blur sm:mt-8 md:flex-row"

            >

              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg bg-surface-container-low px-3">

                <MaterialIcon name="search" className="shrink-0 text-on-surface-variant" />

                <input

                  type="text"

                  placeholder="Nhập tên cơ sở, địa chỉ..."

                  className="w-full min-w-0 bg-transparent py-3 text-sm outline-none"

                />

              </div>

              <Link to="/search" className="w-full shrink-0 md:w-auto">

                <Button size="lg" className="w-full">

                  Tìm kiếm

                </Button>

              </Link>

            </form>

            <div className="mt-4 flex flex-wrap justify-center gap-3">

              <Link to="/map" className="w-full sm:w-auto">

                <Button variant="outline" className="w-full border-white/40 bg-white/10 text-white hover:bg-white/20 sm:w-auto">

                  <MaterialIcon name="map" /> Xem bản đồ

                </Button>

              </Link>

            </div>

          </AnimatedSection>

        </div>

      </section>



      <section className="relative z-10 -mt-6 mx-auto max-w-container-max px-4 sm:-mt-10 sm:px-gutter md:-mt-12">

        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-4">

          {statsLoading ? (

            <LoadingSpinner className="col-span-full mx-auto py-8" />

          ) : (

            <>

              <KpiCard label="Tổng cơ sở" value={stats?.totalFacilities ?? 0} icon="apartment" tone="primary" delay={0} />

              <KpiCard label="Đã duyệt" value={stats?.approved ?? 0} icon="check_circle" tone="tertiary" delay={80} />

              <KpiCard label="Có ảnh thực địa" value={stats?.withFieldPhoto ?? 0} icon="photo_camera" tone="secondary" delay={160} />

              <KpiCard label="Huyện/TP" value={28} icon="location_city" tone="warning" delay={240} />

            </>

          )}

        </div>

      </section>



      <section className="mx-auto max-w-container-max px-4 py-12 sm:px-gutter sm:py-16">

        <AnimatedSection delay={100}>

          <div className="mb-6 flex flex-col gap-2 sm:mb-8 sm:flex-row sm:items-center sm:justify-between">

            <h2 className="text-xl font-bold text-on-surface sm:text-2xl">Cơ sở y tế nổi bật</h2>

            <Link to="/search" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">

              Xem tất cả <MaterialIcon name="arrow_forward" className="text-base" />

            </Link>

          </div>

          {recentLoading ? (

            <LoadingSpinner className="mx-auto" />

          ) : (

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

              {recent?.items.map((f, i) => (

                <Link

                  key={f.id}

                  to={`/co-so/${f.slug}`}

                  className="group rounded-lg border border-outline-variant bg-surface-container-lowest p-4 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md animate-slide-up opacity-0 sm:p-5"

                  style={{ animationDelay: `${120 + i * 60}ms`, animationFillMode: 'forwards' }}

                >

                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">

                    <MaterialIcon name="local_hospital" />

                  </div>

                  <h3 className="font-semibold text-on-surface group-hover:text-primary">{f.name}</h3>

                  <p className="mt-1 line-clamp-2 text-sm text-on-surface-variant">{f.addressLine}</p>

                  {f.facilityType && (

                    <span className="mt-3 inline-block rounded-full bg-secondary/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-secondary">

                      {f.facilityType.name}

                    </span>

                  )}

                </Link>

              ))}

            </div>

          )}

        </AnimatedSection>

      </section>

    </div>

  );

}


