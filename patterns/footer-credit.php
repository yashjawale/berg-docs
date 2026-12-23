<?php
/**
 * Title: Footer credit
 * Slug: berg-docs/footer-credit
 * Description: A line crediting the tool that built the site.
 * Inserter: no
 *
 * @package Berg_Docs
 */

?>
<!-- wp:paragraph {"fontSize":"small"} -->
<p class="has-small-font-size">
	<?php
	printf(
		/* translators: %s: link to Staticberg, the tool that builds the site. */
		esc_html__( 'Built with %s', 'berg-docs' ),
		'<a href="https://github.com/yashjawale/staticberg">Staticberg</a>'
	);
	?>
</p>
<!-- /wp:paragraph -->
