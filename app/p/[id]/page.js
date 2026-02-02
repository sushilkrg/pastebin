import connectDB from '@/lib/mongodb';
import Paste from '@/lib/models/Paste';
import { isExpired } from '@/lib/timeUtils';
import { notFound } from 'next/navigation';
import styles from './paste.module.css';

async function getPaste(id) {
  await connectDB();

  const paste = await Paste.findOne({ pasteId: id }).lean();

  if (!paste) {
    return null;
  }

  const currentTime = Date.now();

  // Check if expired
  if (paste.expiresAt && isExpired(paste.expiresAt, currentTime)) {
    await Paste.deleteOne({ pasteId: id });
    return null;
  }

  // Check if view limit exceeded
  if (paste.remainingViews !== null && paste.remainingViews <= 0) {
    await Paste.deleteOne({ pasteId: id });
    return null;
  }

  // Decrement view count
  if (paste.remainingViews !== null && paste.remainingViews > 0) {
    const newRemainingViews = paste.remainingViews - 1;

    if (newRemainingViews === 0) {
      await Paste.deleteOne({ pasteId: id });
    } else {
      await Paste.updateOne(
        { pasteId: id },
        { $set: { remainingViews: newRemainingViews } }
      );
    }

    paste.remainingViews = newRemainingViews;
  }

  return {
    content: paste.content,
    remainingViews: paste.remainingViews,
    expiresAt: paste.expiresAt ? paste.expiresAt.toISOString() : null,
  };
}

export default async function ViewPastePage({ params }) {
  const { id } = await params;
  const paste = await getPaste(id);

  if (!paste) {
    notFound();
  }

  // FIX: Check if there's any info to display
  const hasInfo = paste.remainingViews !== null || paste.expiresAt !== null;

  return (
    <div className={styles.container}>
      <main className={styles.main}>
        <h1 className={styles.title}>Paste Content</h1>
        
        {/* Only render the info box if there's information to show */}
        {hasInfo && (
          <div className={styles.pasteInfo}>
            {paste.remainingViews !== null && (
              <p>
                Remaining views: <strong>{paste.remainingViews}</strong>
              </p>
            )}
            {paste.expiresAt && (
              <p>
                Expires at:{' '}
                <strong>{new Date(paste.expiresAt).toLocaleString()}</strong>
              </p>
            )}
          </div>
        )}

        <pre className={styles.pasteContent}>{paste.content}</pre>

        <a href="/" className={styles.link}>
          Create a new paste
        </a>
      </main>
    </div>
  );
}
