<?php
/**
 * Title: Page not found
 * Slug: berg-docs/page-not-found
 * Description: The content of the 404 page.
 * Inserter: no
 *
 * @package Berg_Docs
 */

?>
<!-- wp:heading {"level":1} -->
<h1 class="wp-block-heading"><?php echo esc_html_x( 'Page not found', 'heading of the 404 page', 'berg-docs' ); ?></h1>
<!-- /wp:heading -->

<!-- wp:paragraph -->
<p><?php echo esc_html_x( 'The page you are looking for may have moved or may never have existed.', 'text of the 404 page', 'berg-docs' ); ?></p>
<!-- /wp:paragraph -->

<!-- wp:buttons -->
<div class="wp-block-buttons"><!-- wp:button -->
<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php echo esc_html_x( 'Back to the home page', 'button on the 404 page', 'berg-docs' ); ?></a></div>
<!-- /wp:button --></div>
<!-- /wp:buttons -->
