<?php
/* Etusivun valinta (13.10): 'radio' (oletus) = etusivu on radio kuten ennen; 'games' = etusivu on Suorni Games -yrityssivu ja radio on osoitteessa /radio/.
   Radio ei siirry uudelle sivulle: se on edelleen etusivun sisältö, ja sitä näytetään kun osoitteessa on parametri radio (tai src, kanava, biisi, suorni_app).
   Kytkin: Asetukset > Suorni etusivu. Takaisin radioon yhdellä valinnalla. Mitään sisältöä ei poisteta eikä sivua muuteta. */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function suorni_home_games() { return 'games' === get_option( 'suorni_home', 'radio' ); }
/* Näytetäänkö radio tällä pyynnöllä (etusivulla): aina kun tila on radio, muuten vain radio-parametreilla */
function suorni_home_radio_view() {
	if ( ! suorni_home_games() ) { return true; }
	foreach ( array( 'radio', 'src', 'kanava', 'biisi', 'suorni_app' ) as $k ) { if ( isset( $_GET[ $k ] ) ) { return true; } }
	return false;
}
function suorni_home_company_view() { return suorni_home_games() && is_front_page() && ! suorni_home_radio_view(); }

/* Radion osoite: kaunis /radio/ vain jos palvelin oikeasti palauttaa sen, muuten ?radio=1 */
function suorni_home_radio_dir() { return trailingslashit( ABSPATH ) . 'radio'; }
function suorni_radio_url() {
	if ( ! suorni_home_games() ) { return home_url( '/' ); }
	return ( '1' === (string) get_option( 'suorni_home_radio_ok', '' ) ) ? home_url( '/radio/' ) : add_query_arg( 'radio', '1', home_url( '/' ) );
}
add_action( 'admin_init', function () {
	if ( ! suorni_home_games() || get_option( 'suorni_home_dir' ) === SUORNI_VER ) { return; }
	$d  = suorni_home_radio_dir();
	$ok = false;
	$mark = '<!-- suorni-radio-ohjaus -->';
	$f  = $d . '/index.html';
	$own = ! file_exists( $f ) || false !== strpos( (string) @file_get_contents( $f ), $mark );
	if ( $own && ( is_dir( $d ) || @wp_mkdir_p( $d ) ) && ! file_exists( $d . '/index.php' ) ) {
		$u    = add_query_arg( 'radio', '1', home_url( '/' ) );
		$html = '<!DOCTYPE html><html lang="fi"><head><meta charset="utf-8"><title>Radio Suorni</title>' . $mark . '<meta http-equiv="refresh" content="0;url=' . esc_url( $u ) . '"><script>location.replace(' . wp_json_encode( $u ) . '+(location.search?"&"+location.search.slice(1):""));</script></head><body><a href="' . esc_url( $u ) . '">Radio Suorni</a></body></html>';
		if ( false !== @file_put_contents( $f, $html ) ) {
			@chmod( $d, 0755 ); @chmod( $f, 0644 );
			$r  = wp_remote_get( home_url( '/radio/' ), array( 'timeout' => 6, 'redirection' => 0 ) );
			$ok = ( ! is_wp_error( $r ) && 200 === (int) wp_remote_retrieve_response_code( $r ) );
		}
	}
	update_option( 'suorni_home_radio_ok', $ok ? '1' : '0', false );
	update_option( 'suorni_home_dir', SUORNI_VER, false );
} );

/* Yrityssivu etusivun sisällöksi: sisältö vaihdetaan vain näytettäessä, sivun omaa sisältöä ei muuteta */
add_filter( 'the_content', function ( $c ) {
	if ( ! suorni_home_company_view() || ! in_the_loop() || ! is_main_query() ) { return $c; }
	return '[suorni_games_home]';
}, 1 );
/* 13.11: teema voi tulostaa radion yrityssivun sisällön ulkopuolelle; yrityssivulla radiota ei näytetä lainkaan */
add_filter( 'pre_do_shortcode_tag', function ( $ret, $tag ) {
	if ( 'suorni_radio' === $tag && function_exists( 'suorni_home_company_view' ) && suorni_home_company_view() ) { return ''; }
	return $ret;
}, 10, 2 );
add_filter( 'get_canonical_url', function ( $u ) {
	return ( suorni_home_games() && is_front_page() && suorni_home_radio_view() ) ? suorni_radio_url() : $u;
} );
/* Yrityssivun otsikko ja jakokuva */
function suorni_home_title() { return 'Suorni Games – viikinkipelit selaimessa ja puhelimeen'; }
function suorni_home_desc() { return 'Suorni Games tekee suomenkielisiä viikinkipelejä: Pohjolan Valtiaat (strategia), Viikinkimurhat (päättelypeli) ja Kallo edellä (toiminta). Kokeile demoa selaimessa tai lataa peli Google Playsta tai App Storesta.'; }
add_filter( 'pre_get_document_title', function ( $t ) { return suorni_home_company_view() ? suorni_home_title() : $t; }, 21 );
add_action( 'wp_head', function () {
	if ( ! suorni_home_company_view() ) { return; }
	$img = plugins_url( 'pwa/games/jako.jpg', __FILE__ );
	$u   = home_url( '/' );
	echo '<meta name="description" content="' . esc_attr( suorni_home_desc() ) . '">' . "\n";
	echo '<meta property="og:type" content="website"><meta property="og:locale" content="fi_FI"><meta property="og:site_name" content="Suorni Games">' . "\n";
	echo '<meta property="og:title" content="' . esc_attr( suorni_home_title() ) . '"><meta property="og:description" content="' . esc_attr( suorni_home_desc() ) . '"><meta property="og:url" content="' . esc_url( $u ) . '">' . "\n";
	echo '<meta property="og:image" content="' . esc_url( $img ) . '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' . "\n";
	echo '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' . esc_attr( suorni_home_title() ) . '"><meta name="twitter:description" content="' . esc_attr( suorni_home_desc() ) . '"><meta name="twitter:image" content="' . esc_url( $img ) . '">' . "\n";
	$g = array( '@context' => 'https://schema.org', '@graph' => array(
		array( '@type' => 'Organization', '@id' => $u . '#org', 'name' => 'Suorni Games', 'legalName' => 'Reinikka Yhtiöt Ky', 'url' => $u, 'logo' => plugins_url( 'pwa/games/logo.webp', __FILE__ ) ),
		array( '@type' => 'WebSite', '@id' => $u . '#website', 'url' => $u, 'name' => 'Suorni Games', 'inLanguage' => 'fi', 'publisher' => array( '@id' => $u . '#org' ) ),
	) );
	echo '<script type="application/ld+json">' . wp_json_encode( $g, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) . '</script>' . "\n";
}, 6 );

/* Pelien osoitteet: kaunis osoite vain jos se toimii */
function suorni_home_url_valtiaat() {
	return ( function_exists( 'suorni_valtiaat_pretty' ) && suorni_valtiaat_pretty() && '1' === (string) get_option( 'suorni_valtiaat_ok', '' ) ) ? home_url( '/pohjolan-valtiaat/' ) : add_query_arg( 'valtiaat', '1', home_url( '/' ) );
}
function suorni_home_url_vm( $priv = false ) {
	if ( function_exists( 'suorni_games_ok' ) && suorni_games_ok() ) { return home_url( $priv ? '/viikinkimurhat/?tietosuoja' : '/viikinkimurhat/' ); }
	return content_url( 'plugins/viikinkimurhat/peli/' . ( $priv ? 'tietosuoja.html' : 'index.html' ) );
}

add_shortcode( 'suorni_games_home', function () {
	$p  = plugins_url( 'pwa/games/', __FILE__ );
	$s  = function_exists( 'suorni_social_cfg' ) ? suorni_social_cfg() : array( 'contact' => '' );
	$rd = esc_url( suorni_radio_url() );
	$vl = esc_url( suorni_home_url_valtiaat() );
	$vm = esc_url( suorni_home_url_vm() );
	$vp = esc_url( suorni_home_url_vm( true ) );
	$ke = ( function_exists( 'suorni_kallo_ready' ) && suorni_kallo_ready() ) ? esc_url( suorni_kallo_link() ) : '';
	ob_start();
	?>
<style>
.sgh{--bg:#0e1512;--bg2:#16201b;--wood:#3a2a1b;--wood2:#5a4128;--gold:#e0b45a;--ink:#f1e8d6;--mute:#b9ae98;container-type:inline-size;background:var(--bg);color:var(--ink);font:17px/1.55 Georgia,'Times New Roman',serif;border-radius:18px;overflow:hidden;max-width:1080px;margin:16px auto}
.sgh *{box-sizing:border-box}.sgh img{max-width:100%;display:block}.sgh a{color:var(--gold)}
.sgh h1,.sgh h2,.sgh h3{font-family:Georgia,serif;line-height:1.15;margin:0 0 .5em;color:inherit}
.sgh .w{padding:0 22px}
.sgh .btn{display:inline-block;background:linear-gradient(#e7c070,#b88a35);color:#2a1c0c;text-decoration:none;font-weight:700;padding:12px 22px;border-radius:8px;border:2px solid #7a5a22;box-shadow:0 3px 0 #5a4018}
.sgh .btn.o{background:transparent;color:var(--gold);box-shadow:none}
.sgh .nav{display:flex;align-items:center;gap:14px;padding:10px 22px;border-bottom:1px solid #2a3a31}
.sgh .nav img{height:42px;width:42px;border-radius:50%}.sgh .nav b{font-size:18px;letter-spacing:.03em}
.sgh .nav nav{margin-left:auto;display:flex;gap:16px}.sgh .nav nav a{color:var(--ink);text-decoration:none;font-size:15px}
.sgh .hero{position:relative;min-height:440px;display:flex;align-items:flex-end;background:#000}
.sgh .hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.62}
.sgh .hero::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 35%,var(--bg))}
.sgh .hero .w{position:relative;z-index:1;padding-bottom:40px;display:grid;grid-template-columns:170px 1fr;gap:26px;align-items:end;width:100%}
.sgh .hero .lg{width:170px;height:auto;border-radius:16px;border:3px solid var(--wood2);box-shadow:0 8px 22px #000}
.sgh .hero h1{font-size:clamp(28px,6cqw,52px);text-shadow:0 3px 14px #000}
.sgh .hero p{font-size:18px;max-width:560px;color:#f3ead7;text-shadow:0 2px 8px #000;margin:0}
.sgh .hero .b{display:flex;gap:12px;flex-wrap:wrap;margin-top:18px}
.sgh .sec{padding:54px 0}.sgh .sec h2{font-size:clamp(24px,4.5cqw,36px);text-align:center}
.sgh .sub{text-align:center;color:var(--mute);max-width:620px;margin:0 auto 32px}
.sgh .games{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:20px}
.sgh .card{background:linear-gradient(var(--wood),#2a1e13);border:3px solid var(--wood2);border-radius:14px;overflow:hidden;box-shadow:0 10px 30px #0008;display:flex;flex-direction:column}
.sgh .card .im{aspect-ratio:16/10;overflow:hidden;background:#000}.sgh .card .im img{width:100%;height:100%;object-fit:cover}
.sgh .card .tx{padding:20px 20px 24px;display:flex;flex-direction:column;flex:1}
.sgh .card h3{font-size:26px;color:var(--gold)}
.sgh .card .tag{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--mute);margin-bottom:8px}
.sgh .card p{margin:0}.sgh .card ul{padding-left:20px;margin:12px 0 20px;color:#e6dcc6}
.sgh .go{margin-top:auto;display:flex;gap:12px;flex-wrap:wrap;align-items:center}.sgh .go small{color:var(--mute)}
.sgh .st{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:16px;padding-top:14px;border-top:1px solid #5a412855;font-size:13px;color:var(--mute)}
.sgh .st a.lat{display:block;line-height:0}.sgh .st a.lat img{height:46px;width:auto;max-width:none}.sgh .st:has(.lat){gap:12px}.sgh .st:has(.lat) span{flex-basis:100%}
.sgh .st i{font-style:normal;border:1px dashed #8a7048;border-radius:6px;padding:6px 10px;color:#d9c9a6}
.sgh .story{background:var(--bg2);border-block:1px solid #2a3a31}
.sgh .story .w{display:grid;grid-template-columns:1fr 1fr;gap:34px;align-items:center}
.sgh .story img{border-radius:14px;border:3px solid var(--wood2)}.sgh .story h2{text-align:left}
.sgh .radio{display:grid;grid-template-columns:1fr auto;gap:24px;align-items:center;background:linear-gradient(135deg,#1b0f33,#3a1450 55%,#6a1c5c);border:2px solid #ff5fa855;border-radius:16px;padding:28px 32px;box-shadow:0 0 40px #ff5fa822}
.sgh .radio h2{text-align:left;margin-bottom:.3em;color:#fff;text-shadow:0 0 14px #ff5fa8}.sgh .radio p{margin:0;color:#e9d8f3}
.sgh .live{display:inline-block;background:#e23b4a;color:#fff;font:700 12px/1 system-ui;padding:5px 8px;border-radius:4px;margin-bottom:10px;letter-spacing:.08em}
.sgh .co{background:#0a100d;border-top:1px solid #2a3a31;padding:38px 0 30px;font-size:15px;color:var(--mute)}
.sgh .co .w{display:grid;grid-template-columns:auto 1fr auto;gap:24px;align-items:center}
.sgh .co img{width:80px;border-radius:50%}.sgh .co h3{font-size:18px;color:var(--ink);margin:0 0 .3em}.sgh .co p{margin:0}
.sgh .co ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}.sgh .copy{text-align:center;margin-top:22px;font-size:13px}
@container (max-width:960px){.sgh .card h3{font-size:23px}.sgh .card .tx{padding:18px 16px 20px}}
@container (min-width:721px) and (max-width:819px){
.sgh .games{grid-template-columns:1fr 1fr}
.sgh .card:last-child:nth-child(odd){grid-column:1/-1;flex-direction:row}
.sgh .card:last-child:nth-child(odd) .im{flex:0 0 46%;aspect-ratio:auto}
.sgh .card:last-child:nth-child(odd) .im img{position:absolute;inset:0}
.sgh .card .im{position:relative}}
@container (max-width:720px){
.sgh .hero{min-height:480px}.sgh .hero .w{grid-template-columns:1fr}.sgh .hero .lg{width:110px;height:auto}
.sgh .games,.sgh .story .w,.sgh .radio,.sgh .co .w{grid-template-columns:1fr}
.sgh .story h2{text-align:center}.sgh .radio{padding:22px}.sgh .co .w{text-align:center}.sgh .co img{margin:0 auto}
.sgh .nav b{display:none}}
</style>
<div class="sgh">
<div class="nav"><img src="<?php echo esc_url( $p . 'logo.webp' ); ?>" alt="Suorni Games"><b>Suorni Games</b><nav><a href="#sg-pelit">Pelit</a><a href="#sg-radio">Radio</a><a href="#sg-yritys">Yritys</a></nav></div>
<section class="hero"><img src="<?php echo esc_url( $p . 'laiva.webp' ); ?>" alt="" fetchpriority="high">
<div class="w"><img class="lg" src="<?php echo esc_url( $p . 'logo.webp' ); ?>" alt="Suorni Games -logo" width="170" height="170">
<div><h1>Pohjolan pelejä, suoraan selaimeen</h1>
<p>Suorni Games tekee viikinkiaiheisia pelejä puhelimelle, tabletille ja tietokoneelle. Kokeile demoa heti selaimessa, koko peli tulee Google Playhin ja App Storeen.</p>
<div class="b"><a class="btn" href="#sg-pelit">Kokeile demoa</a><a class="btn o" href="<?php echo $rd; ?>">Kuuntele radiota</a></div></div></div></section>
<section class="sec" id="sg-pelit"><div class="w">
<h2>Pelit</h2><p class="sub"><?php echo $ke ? 'Kolme' : 'Kaksi'; ?> peliä, yksi maailma: pimeät metsät, järvet ja revontulet. Demon voi kokeilla suoraan selaimessa, valmiit pelit saat App Storesta ja Google Playsta.</p>
<div class="games">
<article class="card"><div class="im"><img src="<?php echo esc_url( $p . 'kyla.webp' ); ?>" alt="Viikinkikylä järven rannalla" loading="lazy" width="800" height="800"></div><div class="tx">
<div class="tag">Strategia · yksinpeli</div><h3>Pohjolan Valtiaat</h3>
<p>Aloitat tyhjästä metsänreunasta. Raiva tilaa, rakenna kylä ja vie väkesi kivikaudelta aina vahvaan linnoitukseen. Rakennukset avautuvat vuodenaikojen ja aikakausien myötä, ja kertoja kuljettaa tarinaa mukana.</p>
<ul><li>Rakenna kylä ja kasvata väkeä</li><li>Joukot, linnoitukset ja taistelut</li><li>Pelit alkavat leppoisasti, voitot avaavat lisää</li></ul>
<div class="go"><a class="btn" href="<?php echo $vl; ?>">Kokeile demoa</a><small>Suomeksi · demo selaimessa</small></div>
<div class="st"><span>Koko peli</span><i>Google Play · tulossa</i><i>App Store · tulossa</i></div></div></article>
<article class="card"><div class="im"><img src="<?php echo esc_url( $p . 'sauna.webp' ); ?>" alt="Savuava hirsisauna revontulten alla" loading="lazy" width="520" height="520"></div><div class="tx">
<div class="tag">Murhamysteeri · päättelypeli</div><h3>Viikinkimurhat</h3>
<p>Kylässä on tapettu, ja sinä olet lainlukija. Sijoita epäillyt kylän kartalle vihjeiden avulla, kunnes jokaisella rivillä ja sarakkeessa on tasan yksi henkilö. Kylänvanhin Ahto neuvoo, kun jäät jumiin.</p>
<ul><li>Yli 100 tapausta, jotka vaikeutuvat vähitellen</li><li>Uusi päivän murha joka päivä ja tulostaulu</li><li>Kuiva, musta huumori, ei verta. Noin 5 minuuttia per tapaus</li></ul>
<div class="go"><a class="btn" href="<?php echo $vm; ?>">Kokeile demoa</a><small>Suomeksi · <a href="<?php echo $vp; ?>">tietosuojaseloste</a></small></div>
<div class="st"><span>Koko peli</span><a class="lat" href="https://apps.apple.com/fi/app/viikinkimurhat/id6853004678" target="_blank" rel="noopener"><img src="<?php echo esc_url( $p . 'kauppa-apple.svg' ); ?>" alt="Lataa App Storesta" height="46"></a><a class="lat" href="https://play.google.com/store/apps/details?id=fi.suorni.viikinkimurhat" target="_blank" rel="noopener"><img src="<?php echo esc_url( $p . 'kauppa-google.png' ); ?>" alt="Lataa se Google Playsta" height="46"></a></div></div></article>
<?php if ( $ke ) { ?><article class="card"><div class="im"><img src="<?php echo esc_url( $p . 'kallo.webp' ); ?>" alt="Viikinki lentää pää edellä peikon nenää päin" loading="lazy" width="800" height="500"></div><div class="tx">
<div class="tag">Toiminta · kimpoilupeli</div><h3>Kallo edellä</h3>
<p>Laivasi sinkoaa viikinkejä pää edellä hirviöitä päin. Nappaa kimpoilevat urhot kilville, niin seuraava isku on entistä kovempi.</p>
<ul><li>Kymmenen viikinkiä ja 45 legendaa</li><li>Kuusi maailmaa ja päävastukset</li><li>Yhdellä sormella, noin minuutti tai kaksi per kartta</li></ul>
<div class="go"><a class="btn" href="<?php echo $ke; ?>">Kokeile demoa</a><small>Suomeksi · demo selaimessa</small></div>
<div class="st"><span>Koko peli</span><a class="lat" href="https://apps.apple.com/fi/app/kallo-edell%C3%A4/id6852859491" target="_blank" rel="noopener"><img src="<?php echo esc_url( $p . 'kauppa-apple.svg' ); ?>" alt="Lataa App Storesta" height="46"></a><a class="lat" href="https://play.google.com/store/apps/details?id=fi.suorni.kalloedella" target="_blank" rel="noopener"><img src="<?php echo esc_url( $p . 'kauppa-google.png' ); ?>" alt="Lataa se Google Playsta" height="46"></a></div></div></article>
<?php } ?></div></div></section>
<section class="sec story"><div class="w"><img src="<?php echo esc_url( $p . 'leiri.webp' ); ?>" alt="Viikinkileiri järven rannalla revontulten alla" loading="lazy" width="800" height="800">
<div><h2>Tarinat tulevat Pohjolasta</h2>
<p>Pelimme sijoittuvat metsien ja järvien Pohjolaan. Pelit, tarinat ja vihjeet suunnitellaan itse suomeksi. Tyyli on synkkä mutta leppoisa, jännittävä mutta hauska.</p>
<p>Haluamme pelejä, joita voi pelata viiden minuutin tauolla ja joihin on kiva palata huomenna.</p></div></div></section>
<section class="sec" id="sg-radio"><div class="w"><div class="radio"><div>
<span class="live">LIVE</span><h2>Radio Suorni</h2>
<p>Teostovapaa nettiradio, jossa soi oma musiikki ympäri vuorokauden. Juontajina Aino, Sanni, Eino ja Unto. Voit toivoa kappaleita, peukuttaa suosikkeja ja jutella chatissa.</p></div>
<a class="btn" href="<?php echo $rd; ?>">Kuuntele radiota</a></div></div></section>
<footer class="co" id="sg-yritys"><div class="w"><img src="<?php echo esc_url( $p . 'logo.webp' ); ?>" alt="" width="80" height="80" loading="lazy">
<div><h3>Suorni Games ja Suorni Radio</h3><p>Reinikka Yhtiöt Ky. Pohjolan Valtiaat, Viikinkimurhat<?php echo $ke ? ', Kallo edellä' : ''; ?> ja Radio Suorni ovat saman yrityksen tuotteita.</p>
<?php if ( '' !== (string) $s['contact'] ) { ?><p>Yhteys: <a href="mailto:<?php echo esc_attr( $s['contact'] ); ?>"><?php echo esc_html( $s['contact'] ); ?></a></p><?php } ?></div>
<ul><li><a href="<?php echo $vm; ?>">Viikinkimurhat</a></li><li><a href="<?php echo $vl; ?>">Pohjolan Valtiaat</a></li><?php if ( $ke ) { ?><li><a href="<?php echo $ke; ?>">Kallo edellä</a></li><?php } ?><li><a href="<?php echo $rd; ?>">Radio Suorni</a></li><li><a href="<?php echo $vp; ?>">Pelin tietosuojaseloste</a></li></ul></div>
<p class="copy">© <?php echo esc_html( wp_date( 'Y' ) ); ?> Reinikka Yhtiöt Ky<br>App Store on Apple Inc:n palvelumerkki. Google Play ja Google Play -logo ovat Google LLC:n tavaramerkkejä.</p></footer>
</div>
	<?php
	return ob_get_clean();
} );

/* ---------- Asetussivu: Asetukset > Suorni etusivu ---------- */
add_action( 'admin_menu', function () {
	add_options_page( 'Suorni etusivu', 'Suorni etusivu', 'manage_options', 'suorni-etusivu', 'suorni_home_admin' );
} );
add_action( 'admin_post_suorni_home_save', function () {
	if ( ! current_user_can( 'manage_options' ) ) { wp_die( 'Ei oikeuksia.' ); }
	check_admin_referer( 'suorni_home_save' );
	$m = ( isset( $_POST['mode'] ) && 'games' === $_POST['mode'] ) ? 'games' : 'radio';
	if ( 'games' === $m && ( 'page' !== get_option( 'show_on_front' ) || ! (int) get_option( 'page_on_front' ) ) ) {
		wp_safe_redirect( add_query_arg( array( 'page' => 'suorni-etusivu', 'sg' => 'err' ), admin_url( 'options-general.php' ) ) ); exit;
	}
	update_option( 'suorni_home', $m, false );
	delete_option( 'suorni_home_dir' );
	delete_transient( 'suorni_games_ok' );
	wp_safe_redirect( add_query_arg( array( 'page' => 'suorni-etusivu', 'sg' => 'ok' ), admin_url( 'options-general.php' ) ) );
	exit;
} );
function suorni_home_admin() {
	$m = suorni_home_games() ? 'games' : 'radio';
	echo '<div class="wrap"><h1>Suorni etusivu</h1>';
	if ( isset( $_GET['sg'] ) && 'ok' === $_GET['sg'] ) { echo '<div class="notice notice-success"><p>Tallennettu.</p></div>'; }
	if ( isset( $_GET['sg'] ) && 'err' === $_GET['sg'] ) { echo '<div class="notice notice-error"><p>Yrityssivu vaatii, että etusivuksi on valittu staattinen sivu (Asetukset &gt; Lukeminen). Mitään ei muutettu.</p></div>'; }
	echo '<p>Valitse, mitä suorni.fi:n etusivu näyttää. Radio ei katoa: yrityssivun tilassa se löytyy osoitteesta <code>/radio/</code>. Voit palata radioon milloin tahansa.</p>';
	echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '"><input type="hidden" name="action" value="suorni_home_save">';
	wp_nonce_field( 'suorni_home_save' );
	echo '<p><label><input type="radio" name="mode" value="radio"' . checked( $m, 'radio', false ) . '> Radio (kuten ennen)</label></p>';
	echo '<p><label><input type="radio" name="mode" value="games"' . checked( $m, 'games', false ) . '> Suorni Games -yrityssivu (radio osoitteessa /radio/)</label></p>';
	submit_button( 'Tallenna' );
	echo '</form>';
	if ( 'games' === $m ) {
		echo '<p>Radion osoite: <a href="' . esc_url( suorni_radio_url() ) . '" target="_blank" rel="noopener">' . esc_html( suorni_radio_url() ) . '</a>' . ( '1' === (string) get_option( 'suorni_home_radio_ok', '' ) ? '' : ' (lyhyt osoite /radio/ ei ole käytössä, käytetään tätä)' ) . '</p>';
	}
	echo '</div>';
}
