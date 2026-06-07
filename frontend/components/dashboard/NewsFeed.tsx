import React from 'react';
import Card from '../ui/Card';
import { NewsArticle } from '../../types';

const NewsItem: React.FC<{ article: NewsArticle }> = ({ article }) => (
    <a href={article.url} target="_blank" rel="noopener noreferrer" className="block p-4 rounded-lg hover:bg-gray-100 dark:hover:bg-navy-dark transition-colors duration-200 group">
        <div className="flex items-start gap-4">
            <img src={article.imageUrl} alt={article.title} className="w-28 h-20 object-cover rounded-md flex-shrink-0" />
            <div className="flex-grow">
                <h4 className="font-bold text-slate-dark dark:text-brand-white group-hover:text-emerald-green transition-colors duration-200 line-clamp-2">{article.title}</h4>
                <div className="flex items-center gap-4 mt-2 text-xs text-slate-dark dark:text-slate-light">
                    <span>{article.source}</span>
                    <span className="opacity-50">&bull;</span>
                    <span>{article.timestamp}</span>
                </div>
            </div>
        </div>
    </a>
);


const NewsFeed: React.FC<{ articles: NewsArticle[], isLoading: boolean }> = ({ articles, isLoading }) => {
    return (
        <Card title="Latest Financial News">
            {isLoading ? (
                <div className="text-center py-8 text-slate-dark dark:text-slate-light">Loading news...</div>
            ) : (
                <div className="divide-y divide-gray-200 dark:divide-gray-700 -m-6">
                    {articles.map(article => (
                        <NewsItem key={article.id} article={article} />
                    ))}
                </div>
            )}
        </Card>
    );
};

export default NewsFeed;