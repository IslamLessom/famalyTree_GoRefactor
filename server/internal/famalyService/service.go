package famalyService

type FamalyService interface {
	CreateFamaly(familyMember *FamilyMember) (*FamilyMember, error)
	GetFamaly(id string) (FamilyMember, error)
	GetAllFamaly() ([]FamilyMember, error)
	UpdateFamaly(id string, familyMember *FamilyMember) error
	DeleteFamaly(id string) error
	DeleteAllFamaly() error

	// Методы для работы со связями
	CreateRelationship(rel *FamilyRelationship) error
	GetRelationships(memberID string) ([]FamilyRelationship, error)
	DeleteRelationship(id string) error
}

type famalyService struct {
	repo FamalyRepository
}

func NewFamalyService(repo FamalyRepository) FamalyService {
	return &famalyService{repo: repo}
}

func (f *famalyService) CreateFamaly(familyMember *FamilyMember) (*FamilyMember, error) {
	err := f.repo.CreateFamaly(familyMember)

	if err != nil {
		return nil, err
	}

	return familyMember, nil
}

func (f *famalyService) GetFamaly(id string) (FamilyMember, error) {
	familyMember, err := f.repo.GetFamaly(id)

	if err != nil {
		return FamilyMember{}, err
	}

	return *familyMember, nil
}

func (f *famalyService) GetAllFamaly() ([]FamilyMember, error) {
	familyMembers, err := f.repo.GetAllFamaly()

	if err != nil {
		return nil, err
	}

	return familyMembers, nil
}

func (f *famalyService) UpdateFamaly(id string, familyMember *FamilyMember) error {
	err := f.repo.UpdateFamaly(familyMember)

	if err != nil {
		return err
	}

	return nil
}

func (f *famalyService) DeleteFamaly(id string) error {
	err := f.repo.DeleteFamaly(id)

	if err != nil {
		return err
	}

	return nil
}

func (f *famalyService) DeleteAllFamaly() error {
	err := f.repo.DeleteAllFamaly()

	if err != nil {
		return err
	}

	return nil
}

func (f *famalyService) CreateRelationship(rel *FamilyRelationship) error {
	err := f.repo.CreateRelationship(rel)

	if err != nil {
		return err
	}

	return nil
}

func (f *famalyService) GetRelationships(memberID string) ([]FamilyRelationship, error) {
	relationships, err := f.repo.GetRelationships(memberID)

	if err != nil {
		return nil, err
	}

	return relationships, nil
}

func (f *famalyService) DeleteRelationship(id string) error {
	err := f.repo.DeleteRelationship(id)

	if err != nil {
		return err
	}

	return nil
}
