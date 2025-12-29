import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, Save, Edit2, Trash2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { assessmentsApi, AssessmentVM, AssessmentType, QuestionType, QuestionVM } from '@/services/api';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface EditableQuestion {
    id: string;
    questionText: string;
    type: string;
    points: number;
    difficulty?: string;
    tags: string[];
    // Multiple choice
    options?: string[];
    correctAnswer?: string;
    // Coding
    language?: string;
    timeLimit?: string;
    starterCode?: string;
    // Text
    maxLength?: string;
    minWords?: string;
    placeholder?: string;
    // Scenario
    scenarioText?: string;
}

const AssessmentEdit: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [assessment, setAssessment] = useState<AssessmentVM | null>(null);
    const [formData, setFormData] = useState({
        title: '',
        type: '',
        duration: ''
    });
    const [editingQuestion, setEditingQuestion] = useState<EditableQuestion | null>(null);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

    useEffect(() => {
        const fetchAssessment = async () => {
            if (!id) return;

            try {
                setLoading(true);
                const result = await assessmentsApi.getAssessment(id);
                if (result.isSuccess && result.data) {
                    setAssessment(result.data);
                    setFormData({
                        title: result.data.title,
                        type: result.data.type.toLowerCase(),
                        duration: result.data.duration.toString()
                    });
                } else {
                    toast.error(result.errors?.[0] || 'Failed to load assessment');
                    navigate('/admin/assessments');
                }
            } catch (error) {
                console.error('Error fetching assessment:', error);
                toast.error('Failed to load assessment');
                navigate('/admin/assessments');
            } finally {
                setLoading(false);
            }
        };

        fetchAssessment();
    }, [id, navigate]);

    const handleInputChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSave = async () => {
        if (!id) return;

        try {
            setSaving(true);

            const typeMapping: Record<string, AssessmentType> = {
                'technical': AssessmentType.Technical,
                'behavioral': AssessmentType.Behavioral,
                'creative': AssessmentType.Creative
            };

            const result = await assessmentsApi.updateAssessment({
                id,
                title: formData.title,
                type: typeMapping[formData.type] || AssessmentType.Technical,
                duration: parseInt(formData.duration)
            });

            if (result.isSuccess) {
                toast.success('Assessment updated successfully');
                navigate(`/admin/assessments/${id}/view`);
            } else {
                toast.error(result.errors?.[0] || 'Failed to update assessment');
            }
        } catch (error) {
            console.error('Error updating assessment:', error);
            toast.error('Failed to update assessment');
        } finally {
            setSaving(false);
        }
    };

    const parseQuestionConfig = (question: QuestionVM): EditableQuestion => {
        const config = question.configurationJson ? JSON.parse(question.configurationJson) : {};

        return {
            id: question.id,
            questionText: question.questionText,
            type: question.type,
            points: question.points,
            difficulty: config.difficulty || 'medium',
            tags: config.tags || [],
            options: config.options || [],
            correctAnswer: config.correctAnswer || '',
            language: config.language || 'javascript',
            timeLimit: config.timeLimit || '',
            starterCode: config.starterCode || '',
            maxLength: config.maxLength || '',
            minWords: config.minWords || '',
            placeholder: config.placeholder || '',
            scenarioText: config.scenarioText || ''
        };
    };

    const handleEditQuestion = (question: QuestionVM) => {
        setEditingQuestion(parseQuestionConfig(question));
        setIsEditDialogOpen(true);
    };

    const updateEditingQuestion = (field: string, value: any) => {
        if (!editingQuestion) return;
        setEditingQuestion({ ...editingQuestion, [field]: value });
    };

    const handleSaveQuestion = async () => {
        if (!editingQuestion || !id) return;

        try {
            const config: any = {
                tags: editingQuestion.tags,
                difficulty: editingQuestion.difficulty
            };

            // Add type-specific config
            if (editingQuestion.type === 'MultiChoice') {
                config.options = editingQuestion.options;
                config.correctAnswer = editingQuestion.correctAnswer;
                config.multiSelect = false;
            } else if (editingQuestion.type === 'Coding') {
                config.language = editingQuestion.language;
                config.timeLimit = editingQuestion.timeLimit;
                config.starterCode = editingQuestion.starterCode;
            } else if (editingQuestion.type === 'Text') {
                config.maxLength = editingQuestion.maxLength;
                config.minWords = editingQuestion.minWords;
                config.placeholder = editingQuestion.placeholder;
            } else if (editingQuestion.type === 'Scenario') {
                config.scenarioText = editingQuestion.scenarioText;
            }

            const result = await assessmentsApi.updateQuestion({
                id: editingQuestion.id,
                questionText: editingQuestion.questionText,
                type: editingQuestion.type as QuestionType,
                points: editingQuestion.points,
                configurationJson: JSON.stringify(config)
            });

            if (result.isSuccess) {
                toast.success('Question updated successfully');
                setIsEditDialogOpen(false);

                // Refresh assessment data
                const refreshResult = await assessmentsApi.getAssessment(id);
                if (refreshResult.isSuccess && refreshResult.data) {
                    setAssessment(refreshResult.data);
                }
            } else {
                toast.error(result.errors?.[0] || 'Failed to update question');
            }
        } catch (error) {
            console.error('Error updating question:', error);
            toast.error('Failed to update question');
        }
    };

    const handleDeleteQuestion = async (questionId: string) => {
        if (!window.confirm('Are you sure you want to delete this question?')) return;

        try {
            const result = await assessmentsApi.deleteQuestion(questionId);
            if (result.isSuccess) {
                toast.success('Question deleted successfully');

                // Refresh assessment data
                if (id) {
                    const refreshResult = await assessmentsApi.getAssessment(id);
                    if (refreshResult.isSuccess && refreshResult.data) {
                        setAssessment(refreshResult.data);
                    }
                }
            } else {
                toast.error(result.errors?.[0] || 'Failed to delete question');
            }
        } catch (error) {
            console.error('Error deleting question:', error);
            toast.error('Failed to delete question');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-4 text-muted-foreground">Loading assessment...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <title>Edit Assessment | Hyrme Admin</title>
            <meta name="description" content="Edit assessment details and questions" />

            <main className="max-w-6xl mx-auto px-6 py-8">
                <Button
                    variant="ghost"
                    onClick={() => navigate(`/admin/assessments/${id}/view`)}
                    className="mb-4"
                >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Assessment
                </Button>

                <h1 className="text-3xl font-bold text-foreground mb-8">Edit Assessment</h1>

                {/* Basic Details */}
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle>Assessment Details</CardTitle>
                        <CardDescription>Update the basic information for this assessment</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div>
                            <Label htmlFor="title">Assessment Title *</Label>
                            <Input
                                id="title"
                                placeholder="e.g., Frontend Developer Technical Test"
                                value={formData.title}
                                onChange={(e) => handleInputChange('title', e.target.value)}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="type">Assessment Type *</Label>
                                <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select assessment type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="technical">Technical</SelectItem>
                                        <SelectItem value="behavioral">Behavioral</SelectItem>
                                        <SelectItem value="creative">Creative</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label htmlFor="duration">Duration (minutes) *</Label>
                                <Input
                                    id="duration"
                                    type="number"
                                    placeholder="90"
                                    value={formData.duration}
                                    onChange={(e) => handleInputChange('duration', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex gap-2 justify-end">
                            <Button
                                variant="outline"
                                onClick={() => navigate(`/admin/assessments/${id}/view`)}
                                disabled={saving}
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleSave}
                                disabled={saving || !formData.title || !formData.type || !formData.duration}
                            >
                                <Save className="h-4 w-4 mr-2" />
                                {saving ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* Questions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Questions ({assessment?.questions.length || 0})</CardTitle>
                        <CardDescription>Manage questions for this assessment</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {assessment?.questions.map((question, index) => (
                                <div key={question.id} className="p-4 border rounded-lg">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="font-semibold">Q{index + 1}</span>
                                                <span className="text-xs text-muted-foreground">{question.type}</span>
                                                <span className="text-xs font-medium">{question.points} points</span>
                                            </div>
                                            <p className="text-sm">{question.questionText}</p>
                                        </div>
                                        <div className="flex gap-1">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleEditQuestion(question)}
                                            >
                                                <Edit2 className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => handleDeleteQuestion(question.id)}
                                            >
                                                <Trash2 className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))}

                            {(!assessment?.questions || assessment.questions.length === 0) && (
                                <div className="text-center py-8 text-muted-foreground">
                                    No questions in this assessment yet
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </main>

            {/* Edit Question Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Question</DialogTitle>
                        <DialogDescription>Update the question details and configuration</DialogDescription>
                    </DialogHeader>

                    {editingQuestion && (
                        <div className="space-y-4">
                            {/* Question Text */}
                            <div>
                                <Label>Question Text *</Label>
                                <Textarea
                                    value={editingQuestion.questionText}
                                    onChange={(e) => updateEditingQuestion('questionText', e.target.value)}
                                    rows={3}
                                    placeholder="Enter your question..."
                                />
                            </div>

                            {/* Question Type, Difficulty, Points */}
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <Label>Type</Label>
                                    <Input value={editingQuestion.type} disabled className="bg-muted" />
                                </div>

                                <div>
                                    <Label>Difficulty</Label>
                                    <Select
                                        value={editingQuestion.difficulty || 'medium'}
                                        onValueChange={(value) => updateEditingQuestion('difficulty', value)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="easy">Easy</SelectItem>
                                            <SelectItem value="medium">Medium</SelectItem>
                                            <SelectItem value="hard">Hard</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div>
                                    <Label>Points *</Label>
                                    <Input
                                        type="number"
                                        placeholder="10"
                                        value={editingQuestion.points}
                                        onChange={(e) => updateEditingQuestion('points', parseInt(e.target.value) || 10)}
                                    />
                                </div>
                            </div>

                            {/* Type-specific fields */}
                            {editingQuestion.type === 'MultiChoice' && (
                                <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
                                    <Label className="text-sm font-medium">Multiple Choice Options</Label>
                                    <div className="space-y-2">
                                        {[0, 1, 2, 3].map((optIndex) => (
                                            <div key={optIndex} className="flex gap-2">
                                                <span className="text-sm font-medium w-6 flex items-center">
                                                    {String.fromCharCode(65 + optIndex)}.
                                                </span>
                                                <Input
                                                    placeholder={`Option ${String.fromCharCode(65 + optIndex)}`}
                                                    value={editingQuestion.options?.[optIndex] || ''}
                                                    onChange={(e) => {
                                                        const newOptions = [...(editingQuestion.options || ['', '', '', ''])];
                                                        newOptions[optIndex] = e.target.value;
                                                        updateEditingQuestion('options', newOptions);
                                                    }}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <div>
                                        <Label className="text-sm">Correct Answer</Label>
                                        <Select
                                            value={editingQuestion.correctAnswer || ''}
                                            onValueChange={(value) => updateEditingQuestion('correctAnswer', value)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select correct answer" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {editingQuestion.options?.map((option, idx) => (
                                                    option && (
                                                        <SelectItem key={idx} value={option}>
                                                            {String.fromCharCode(65 + idx)}. {option}
                                                        </SelectItem>
                                                    )
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            )}

                            {editingQuestion.type === 'Coding' && (
                                <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
                                    <Label className="text-sm font-medium">Coding Challenge Details</Label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label className="text-sm">Programming Language</Label>
                                            <Select
                                                value={editingQuestion.language || 'javascript'}
                                                onValueChange={(value) => updateEditingQuestion('language', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="javascript">JavaScript</SelectItem>
                                                    <SelectItem value="python">Python</SelectItem>
                                                    <SelectItem value="java">Java</SelectItem>
                                                    <SelectItem value="csharp">C#</SelectItem>
                                                    <SelectItem value="typescript">TypeScript</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div>
                                            <Label className="text-sm">Time Limit (minutes)</Label>
                                            <Input
                                                type="number"
                                                placeholder="30"
                                                value={editingQuestion.timeLimit || ''}
                                                onChange={(e) => updateEditingQuestion('timeLimit', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="text-sm">Starter Code (optional)</Label>
                                        <Textarea
                                            placeholder="function solution() {&#10;  // Your code here&#10;}"
                                            value={editingQuestion.starterCode || ''}
                                            onChange={(e) => updateEditingQuestion('starterCode', e.target.value)}
                                            rows={4}
                                            className="font-mono text-sm"
                                        />
                                    </div>
                                </div>
                            )}

                            {editingQuestion.type === 'Text' && (
                                <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
                                    <Label className="text-sm font-medium">Text Answer Configuration</Label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <Label className="text-sm">Max Characters</Label>
                                            <Input
                                                type="number"
                                                placeholder="500"
                                                value={editingQuestion.maxLength || ''}
                                                onChange={(e) => updateEditingQuestion('maxLength', e.target.value)}
                                            />
                                        </div>
                                        <div>
                                            <Label className="text-sm">Minimum Words (optional)</Label>
                                            <Input
                                                type="number"
                                                placeholder="50"
                                                value={editingQuestion.minWords || ''}
                                                onChange={(e) => updateEditingQuestion('minWords', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <Label className="text-sm">Placeholder (optional)</Label>
                                        <Input
                                            placeholder="e.g., Type your answer here..."
                                            value={editingQuestion.placeholder || ''}
                                            onChange={(e) => updateEditingQuestion('placeholder', e.target.value)}
                                        />
                                    </div>
                                </div>
                            )}

                            {editingQuestion.type === 'Scenario' && (
                                <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
                                    <Label className="text-sm font-medium">Scenario Details</Label>
                                    <div>
                                        <Label className="text-sm">Scenario Description</Label>
                                        <Textarea
                                            placeholder="Describe the scenario..."
                                            value={editingQuestion.scenarioText || ''}
                                            onChange={(e) => updateEditingQuestion('scenarioText', e.target.value)}
                                            rows={4}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Tags */}
                            <div>
                                <Label>Tags (comma separated)</Label>
                                <Input
                                    placeholder="e.g., React, TypeScript"
                                    value={editingQuestion.tags.join(', ')}
                                    onChange={(e) => updateEditingQuestion('tags',
                                        e.target.value.split(',').map(tag => tag.trim())
                                    )}
                                />
                            </div>
                        </div>
                    )}

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSaveQuestion}>
                            <Save className="h-4 w-4 mr-2" />
                            Save Question
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default AssessmentEdit;
