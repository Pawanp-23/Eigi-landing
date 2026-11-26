import aman from '../../assets/founders/aman-khandelwal.webp'
import mrunmay from '../../assets/founders/mrunmay-chichkhede.webp'
import { FOUNDERS, TRIBE } from '../../content/people.ts'
import { LINKS } from '../../content/site.ts'
import { photoOf } from '../../lib/teamPhotos.ts'
import { SitePage, Stats } from '../Landing/SitePage.tsx'

const FOUNDER_PHOTOS = [aman, mrunmay]

/** The collage: six portraits in tribe order, with Pawan's own centred between the two rows. */
const COLLAGE = TRIBE.filter(t => photoOf(t.name, t.photo))
const MID_PERSON = TRIBE.find(t => t.name === 'Pawan Patil')
const MID_PHOTO = MID_PERSON ? photoOf(MID_PERSON.name, MID_PERSON.photo) : undefined

/** Humans at Eigi (/humans/): the mission, the Sensei who guide the tribe, and the Sherpas, our engineers. */
export function HumansPage() {
  // the left column: the two groups on the page, and the way to reach them
  const rail = (
    <nav className="ridx" aria-label="On this page">
      <span className="ridx-h">The tribe</span>
      <a href="#people"><b>01</b><span>Sensei</span></a>
      <a href="#sherpas"><b>02</b><span>Sherpas</span></a>
      <a href={LINKS.email}><b>&rarr;</b><span>Say hello to the tribe</span></a>
    </nav>
  )
  return (
    <SitePage id="humans" path="/humans/" crumb="Humans at Eigi" labelledBy="humans-title" rail={rail} railWhatsapp={false}>
      <div className="w pgh pg-hero">
        <div>
          <span className="lab">One mission. One technical tribe.</span>
          <h1 className="big" id="humans-title">Humans at Eigi. <span className="mu">We’re on a mission to make AI work for everyone.</span></h1>
          <div className="cin">
            <p className="lede">AI is changing how work gets done, faster than most businesses can keep up. Something this big should help better our society, not just the biggest companies.</p>
            <div>
              <p>That’s why we’re building a technical tribe: people who care about turning AI’s possibilities into something useful in everyday life.</p>
              <p>Our Sensei and Sherpas are all members of this tribe. Different roles, one shared purpose: to help people and communities move forward with AI.</p>
              <p><a className="ul" href="#people">Meet the tribe ↓</a></p>
            </div>
          </div>
        </div>
        <div className="mos" aria-hidden="true">
          <div className="mos-col">{COLLAGE.slice(0, 2).map(t => <img key={t.name} src={photoOf(t.name, t.photo)} alt="" width="200" height="250" decoding="async" />)}</div>
          <div className="mos-col">
            {COLLAGE.slice(2, 3).map(t => <img key={t.name} src={photoOf(t.name, t.photo)} alt="" width="200" height="250" decoding="async" />)}
            {MID_PHOTO && <img className="mos-mid" src={MID_PHOTO} alt="" width="200" height="250" decoding="async" />}
            {COLLAGE.slice(3, 4).map(t => <img key={t.name} src={photoOf(t.name, t.photo)} alt="" width="200" height="250" decoding="async" />)}
          </div>
          <div className="mos-col">{COLLAGE.slice(4, 6).map(t => <img key={t.name} src={photoOf(t.name, t.photo)} alt="" width="200" height="250" decoding="async" />)}</div>
        </div>
      </div>

      {/* phones: the index follows the hero (on a computer it sits in the left column) */}
      <div className="rail-echo">{rail}</div>
      <Stats label="The tribe in numbers" items={[
        { value: String(FOUNDERS.length), what: 'co-founders guiding the tribe', source: FOUNDERS.map(f => f.name).join(' and ') },
        { value: String(TRIBE.filter(t => t.team === 'sherpa').length), what: 'Sherpas across engineering, research, operations and marketing', source: 'Every one of them, below' },
        { value: '1', what: 'mission: make AI work for everyone', source: 'The reason the tribe exists' },
      ]} />

      <section className="sec" id="people" aria-labelledby="people-title">
        <div className="w">
          <div className="hair" /><span className="lab">Our senior leadership</span>
          <h2 className="big" id="people-title">Sensei. <span className="mu">Guiding the tribe.</span></h2>
          <p className="sec-p">Our Sensei bring the direction and care that guide our technical tribe. Together with our Sherpas, they’re building towards one mission: making AI work for everyone.</p>
          <div className="pg pg-lead">
            {FOUNDERS.map((f, i) => (
              <article key={f.name} className="pc">
                <figure><img src={FOUNDER_PHOTOS[i]} alt={`${f.name}, ${f.role}`} width="320" height="372" loading="lazy" decoding="async" /></figure>
                <div>{f.name}<span>{f.role}</span><p>{f.line}</p></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" id="sherpas" aria-labelledby="sherpas-title">
        <div className="w">
          <div className="hair" /><span className="lab">Our forward-deployed engineers</span>
          <h2 className="big" id="sherpas-title">Sherpas. <span className="mu">With you on the climb.</span></h2>
          <p className="sec-p">Our FDE teammates work alongside your team: understanding the work, building around real needs, and helping AI become part of the everyday.</p>
          <p className="sec-p">They bring our mission to life, one workflow and one working relationship at a time. <a className="ul" href={LINKS.email}>Say hello to the tribe ↗</a></p>
          <div className="pg">
            {TRIBE.map(t => {
              const src = photoOf(t.name, t.photo)
              return (
                <article key={t.name} className="pc">
                  <figure>{src && <img src={src} alt={`${t.name}, ${t.role}`} width="240" height="279" loading="lazy" decoding="async" />}</figure>
                  <div>{t.name}<span>{t.role}</span>{t.hook && <p>{t.hook}</p>}</div>
                </article>
              )
            })}
          </div>
        </div>
      </section>
    </SitePage>
  )
}
